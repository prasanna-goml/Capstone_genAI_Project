#!/usr/bin/env python3
"""
CLI Script to ingest and index all IT Helpdesk documents into local Qdrant vector database.
Usage:
    python scripts/ingest_documents.py
"""

import sys
import os
from pathlib import Path

# Add project root to python path
project_root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(project_root))

from backend.app.ai.rag import RAGEngine
from backend.app.config import settings

def main():
    print("=" * 60)
    print("  IT Helpdesk Knowledge Ingestion & Vector Indexing")
    print("=" * 60)
    print(f"[DOCS] Document Directory : {Path(settings.DATA_DIR).resolve()}")
    print(f"[STORE] Qdrant Storage    : {Path(settings.QDRANT_PATH).resolve()}")
    print(f"[MODEL] Embedding Model   : {settings.EMBEDDING_MODEL}")
    print(f"[COLL] Collection Name    : {settings.COLLECTION_NAME}")
    print("-" * 60)
    print("[INIT] Initializing FastEmbed model and Qdrant local client...")

    try:
        rag = RAGEngine.get_instance()
        print("[INDEX] Reading documents, parsing chunks, and generating vectors...")
        result = rag.ingest_all_documents()
        
        print("-" * 60)
        if result.get("status") == "success":
            print("[SUCCESS] INGESTION COMPLETE!")
            print(f"   Total Documents : {result.get('total_documents')}")
            print(f"   Total Chunks    : {result.get('total_chunks')}")
            print(f"   Details         : {result.get('message')}")
        else:
            print(f"[WARNING] Result: {result.get('status')}")
            print(f"   Message: {result.get('message')}")
        print("=" * 60)
    except Exception as e:
        print(f"[ERROR] Ingestion failed with error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
