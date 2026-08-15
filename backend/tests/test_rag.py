import pytest
from pathlib import Path
from backend.app.ai.rag import RAGEngine
from backend.app.config import settings

def test_rag_engine_singleton():
    rag1 = RAGEngine.get_instance()
    rag2 = RAGEngine.get_instance()
    assert rag1 is rag2

def test_document_chunking():
    rag = RAGEngine.get_instance()
    sample_text = """# Test Title
This is the first paragraph with some details about VPN connection.

## Section 1
Here is section one containing specific instructions for users.

## Section 2
Here is section two containing troubleshooting tips for Wi-Fi.
"""
    chunks = rag._chunk_text(sample_text, chunk_size=100, chunk_overlap=20)
    assert len(chunks) >= 2
    assert any("VPN" in c for c in chunks)

def test_document_ingestion_and_search():
    rag = RAGEngine.get_instance()
    result = rag.ingest_all_documents()
    
    assert result["status"] == "success"
    assert result["total_documents"] >= 5
    assert result["total_chunks"] >= 5

    # Test search for VPN
    vpn_results = rag.search_similar_chunks("How to reset VPN password", top_k=2)
    assert len(vpn_results) > 0
    assert any("vpn" in r["document"].lower() for r in vpn_results)

    # Test search for Wi-Fi
    wifi_results = rag.search_similar_chunks("Wi-Fi connection error DNS flush", top_k=2)
    assert len(wifi_results) > 0
    assert any("wifi" in r["document"].lower() for r in wifi_results)

def test_get_available_topics():
    rag = RAGEngine.get_instance()
    topics = rag.get_available_topics()
    assert len(topics) >= 5
    doc_names = [t["document_name"] for t in topics]
    assert "vpn_guide.md" in doc_names
    assert "laptop_policy.md" in doc_names
    assert "git_setup.md" in doc_names

def test_get_document_details():
    rag = RAGEngine.get_instance()
    details = rag.get_document_details("vpn_guide.md")
    assert details is not None
    assert details["document_name"] == "vpn_guide.md"
    assert "VPN" in details["title"]
    assert len(details["content"]) > 100
