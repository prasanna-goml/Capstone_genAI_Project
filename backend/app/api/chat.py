from fastapi import APIRouter, HTTPException, status
from backend.app.schemas.chat import (
    ChatRequest, 
    ChatResponse, 
    TopicsResponse, 
    TopicItem, 
    DocumentDetailResponse, 
    IngestResponse
)
from backend.app.ai.agent import HelpdeskAgent
from backend.app.ai.rag import RAGEngine

router = APIRouter(prefix="/api", tags=["Helpdesk"])

agent = HelpdeskAgent()

@router.post("/chat", response_model=ChatResponse, summary="Ask IT Helpdesk a Question")
async def chat_endpoint(request: ChatRequest):
    """Processes user queries via Tool Calling & RAG Grounded Generation."""
    try:
        response = agent.process_query(message=request.message, history=request.history)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error executing agent pipeline: {str(e)}"
        )

@router.get("/topics", response_model=TopicsResponse, summary="List Available Knowledge Base Topics")
async def list_topics_endpoint():
    """Returns all indexed corporate IT topics and documents."""
    rag = RAGEngine.get_instance()
    raw_topics = rag.get_available_topics()
    topics = [TopicItem(**t) for t in raw_topics]
    return TopicsResponse(total_topics=len(topics), topics=topics)

@router.get("/documents/{document_name}", response_model=DocumentDetailResponse, summary="Get Full Document Content")
async def get_document_endpoint(document_name: str):
    """Returns the full markdown/text content for a specific IT document."""
    rag = RAGEngine.get_instance()
    details = rag.get_document_details(document_name)
    if not details:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document '{document_name}' not found."
        )
    return DocumentDetailResponse(
        document_name=details["document_name"],
        title=details["title"],
        content=details["content"],
        total_characters=details["total_characters"]
    )

@router.post("/ingest", response_model=IngestResponse, summary="Re-index Knowledge Base Documents")
async def ingest_documents_endpoint():
    """Scans the data directory and rebuilds Qdrant vector embeddings."""
    rag = RAGEngine.get_instance()
    result = rag.ingest_all_documents()
    return IngestResponse(
        status=result.get("status", "success"),
        total_documents=result.get("total_documents", 0),
        total_chunks=result.get("total_chunks", 0),
        message=result.get("message", "Ingestion completed.")
    )
