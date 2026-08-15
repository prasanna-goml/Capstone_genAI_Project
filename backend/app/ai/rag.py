import os
import re
from pathlib import Path
from typing import List, Dict, Any, Optional
import uuid

from fastembed import TextEmbedding
from qdrant_client import QdrantClient
from qdrant_client.http import models as rest_models
from pypdf import PdfReader

from backend.app.config import settings

class RAGEngine:
    _instance: Optional["RAGEngine"] = None

    def __init__(self):
        self.embedding_model = TextEmbedding(model_name=settings.EMBEDDING_MODEL)
        
        # Ensure qdrant path directory exists
        os.makedirs(settings.QDRANT_PATH, exist_ok=True)
        self.qdrant_client = QdrantClient(path=settings.QDRANT_PATH)
        
        # Initialize collection if not present
        self._init_collection()

    @classmethod
    def get_instance(cls) -> "RAGEngine":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _init_collection(self):
        """Ensure the Qdrant collection exists with cosine similarity."""
        collections = self.qdrant_client.get_collections().collections
        exists = any(c.name == settings.COLLECTION_NAME for c in collections)
        
        if not exists:
            # BAAI/bge-small-en-v1.5 has vector size of 384
            self.qdrant_client.create_collection(
                collection_name=settings.COLLECTION_NAME,
                vectors_config=rest_models.VectorParams(
                    size=384,
                    distance=rest_models.Distance.COSINE
                )
            )

    def _extract_markdown_title_and_sections(self, content: str) -> tuple[str, List[str]]:
        """Extract main H1 title and H2/H3 section names from Markdown."""
        lines = content.splitlines()
        title = "IT Document"
        sections = []
        
        for line in lines:
            line_str = line.strip()
            if line_str.startswith("# ") and title == "IT Document":
                title = line_str.lstrip("# ").strip()
            elif line_str.startswith("## ") or line_str.startswith("### "):
                clean_sec = line_str.lstrip("# ").strip()
                if clean_sec:
                    sections.append(clean_sec)
                    
        return title, sections

    def _chunk_text(self, text: str, chunk_size: int = 500, chunk_overlap: int = 80) -> List[str]:
        """Split text into overlapping chunks, preferring paragraph/section boundaries."""
        paragraphs = re.split(r'\n\s*\n', text)
        chunks = []
        current_chunk = ""

        for para in paragraphs:
            para = para.strip()
            if not para:
                continue

            if len(current_chunk) + len(para) + 2 <= chunk_size:
                if current_chunk:
                    current_chunk += "\n\n" + para
                else:
                    current_chunk = para
            else:
                if current_chunk:
                    chunks.append(current_chunk)
                
                # If paragraph itself is larger than chunk_size, split by sentences or fixed length
                if len(para) > chunk_size:
                    start = 0
                    while start < len(para):
                        end = start + chunk_size
                        chunks.append(para[start:end].strip())
                        start += (chunk_size - chunk_overlap)
                    current_chunk = ""
                else:
                    current_chunk = para

        if current_chunk:
            chunks.append(current_chunk)

        return chunks

    def load_document(self, file_path: Path) -> tuple[str, str, List[str], List[str]]:
        """Loads Markdown or PDF and returns (content, title, sections, chunks)."""
        filename = file_path.name
        content = ""
        
        if file_path.suffix.lower() == ".md":
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
            title, sections = self._extract_markdown_title_and_sections(content)
        elif file_path.suffix.lower() == ".pdf":
            reader = PdfReader(str(file_path))
            pages_text = [page.extract_text() or "" for page in reader.pages]
            content = "\n\n".join(pages_text)
            title = filename.replace(".pdf", "").replace("_", " ").title()
            sections = [f"Page {i+1}" for i in range(len(reader.pages))]
        else:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            title = filename
            sections = []

        chunks = self._chunk_text(content)
        return content, title, sections, chunks

    def ingest_all_documents(self) -> Dict[str, Any]:
        """Reads all documents from data directory, generates embeddings, and re-indexes into Qdrant."""
        data_path = Path(settings.DATA_DIR)
        if not data_path.exists():
            return {
                "status": "error",
                "total_documents": 0,
                "total_chunks": 0,
                "message": f"Data directory not found at {data_path.resolve()}"
            }

        # Clear existing collection and recreate
        try:
            self.qdrant_client.delete_collection(settings.COLLECTION_NAME)
        except Exception:
            pass
        self._init_collection()

        doc_files = list(data_path.glob("*.md")) + list(data_path.glob("*.pdf"))
        all_chunks = []
        all_payloads = []

        for doc_path in doc_files:
            content, title, sections, chunks = self.load_document(doc_path)
            for idx, chunk in enumerate(chunks):
                all_chunks.append(chunk)
                all_payloads.append({
                    "document_name": doc_path.name,
                    "title": title,
                    "chunk_index": idx,
                    "text": chunk,
                    "file_path": str(doc_path)
                })

        if not all_chunks:
            return {
                "status": "warning",
                "total_documents": 0,
                "total_chunks": 0,
                "message": "No documents found to index in data directory."
            }

        # Generate dense embeddings in batch
        embeddings = list(self.embedding_model.embed(all_chunks))
        
        points = []
        for idx, (emb, payload) in enumerate(zip(embeddings, all_payloads)):
            points.append(
                rest_models.PointStruct(
                    id=str(uuid.uuid4()),
                    vector=emb.tolist(),
                    payload=payload
                )
            )

        self.qdrant_client.upsert(
            collection_name=settings.COLLECTION_NAME,
            points=points
        )

        return {
            "status": "success",
            "total_documents": len(doc_files),
            "total_chunks": len(all_chunks),
            "message": f"Successfully indexed {len(doc_files)} documents into {len(all_chunks)} vector chunks."
        }

    def search_similar_chunks(self, query: str, top_k: int = 4, score_threshold: Optional[float] = None) -> List[Dict[str, Any]]:
        """Computes query embedding and retrieves top-k matching chunks from Qdrant."""
        if score_threshold is None:
            score_threshold = settings.SCORE_THRESHOLD

        query_emb = list(self.embedding_model.embed([query]))[0]
        
        # Check if collection is empty
        try:
            collection_info = self.qdrant_client.get_collection(settings.COLLECTION_NAME)
            if collection_info.points_count == 0:
                # Auto-ingest if empty
                self.ingest_all_documents()
        except Exception:
            self._init_collection()
            self.ingest_all_documents()

        # Query Qdrant vector collection
        hits = []
        if hasattr(self.qdrant_client, "query_points"):
            response = self.qdrant_client.query_points(
                collection_name=settings.COLLECTION_NAME,
                query=query_emb.tolist(),
                limit=top_k,
                score_threshold=score_threshold
            )
            hits = response.points
        elif hasattr(self.qdrant_client, "search"):
            hits = self.qdrant_client.search(
                collection_name=settings.COLLECTION_NAME,
                query_vector=query_emb.tolist(),
                limit=top_k,
                score_threshold=score_threshold
            )

        results = []
        for hit in hits:
            payload = hit.payload or {}
            results.append({
                "document": payload.get("document_name", "unknown"),
                "title": payload.get("title", ""),
                "snippet": payload.get("text", ""),
                "score": round(float(hit.score), 4) if hit.score is not None else None,
                "chunk_index": payload.get("chunk_index", 0)
            })

        return results

    def get_available_topics(self) -> List[Dict[str, Any]]:
        """Returns structured metadata for all documents in the knowledge base."""
        data_path = Path(settings.DATA_DIR)
        if not data_path.exists():
            return []

        doc_files = sorted(list(data_path.glob("*.md")) + list(data_path.glob("*.pdf")))
        topics = []

        category_map = {
            "vpn_guide.md": "Network & Remote Access",
            "wifi_troubleshooting.md": "Network & Wireless",
            "laptop_policy.md": "Hardware & Asset Management",
            "git_setup.md": "Developer Tools & Version Control",
            "software_policy.md": "Software, Licensing & Security"
        }

        for doc_path in doc_files:
            content, title, sections, _ = self.load_document(doc_path)
            # Create a 1-sentence summary
            first_lines = [l.strip() for l in content.splitlines() if l.strip() and not l.startswith("#")]
            summary = first_lines[0] if first_lines else f"Official documentation for {title}."
            
            category = category_map.get(doc_path.name, "General IT")

            topics.append({
                "document_name": doc_path.name,
                "title": title,
                "category": category,
                "summary": summary[:200],
                "sections": sections[:6]
            })

        return topics

    def get_document_details(self, document_name: str) -> Optional[Dict[str, Any]]:
        """Returns raw content and metadata for a specific document."""
        data_path = Path(settings.DATA_DIR)
        doc_path = data_path / document_name
        
        if not doc_path.exists() or not doc_path.is_file():
            # Check without extension or case-insensitively
            matched = [f for f in data_path.glob("*") if f.name.lower() == document_name.lower() or f.stem.lower() == document_name.lower()]
            if matched:
                doc_path = matched[0]
            else:
                return None

        content, title, sections, chunks = self.load_document(doc_path)
        return {
            "document_name": doc_path.name,
            "title": title,
            "content": content,
            "sections": sections,
            "total_chunks": len(chunks),
            "total_characters": len(content)
        }
