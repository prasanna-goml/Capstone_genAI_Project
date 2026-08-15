import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock, patch

from backend.app.main import app
from backend.app.schemas.chat import ChatResponse, SourceInfo, ToolCallInfo

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "it-helpdesk-api"
    assert "rag_ready" in data

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()

def test_get_topics_endpoint():
    response = client.get("/api/topics")
    assert response.status_code == 200
    data = response.json()
    assert "topics" in data
    assert data["total_topics"] >= 5

def test_get_document_endpoint():
    response = client.get("/api/documents/vpn_guide.md")
    assert response.status_code == 200
    data = response.json()
    assert data["document_name"] == "vpn_guide.md"
    assert "content" in data

def test_get_nonexistent_document_endpoint():
    response = client.get("/api/documents/non_existent_file.md")
    assert response.status_code == 404

def test_chat_endpoint_mocked():
    mock_response = ChatResponse(
        answer="To reset your VPN password, navigate to https://id.company.com/reset-password.",
        sources=[
            SourceInfo(
                document="vpn_guide.md",
                title="Corporate VPN Configuration & Troubleshooting Guide",
                snippet="Your VPN credentials are synchronized with your primary Corporate SSO Identity...",
                score=0.92
            )
        ],
        tools_used=[
            ToolCallInfo(
                tool_name="search_knowledge",
                arguments={"query": "How do I reset my VPN password?"},
                result_summary="Retrieved 1 results"
            )
        ],
        processing_time_ms=120.5
    )

    with patch("backend.app.api.chat.agent.process_query", return_value=mock_response):
        response = client.post("/api/chat", json={"message": "How do I reset my VPN password?"})
        assert response.status_code == 200
        data = response.json()
        assert "reset your VPN password" in data["answer"]
        assert len(data["sources"]) == 1
        assert data["sources"][0]["document"] == "vpn_guide.md"
        assert len(data["tools_used"]) == 1
        assert data["tools_used"][0]["tool_name"] == "search_knowledge"
