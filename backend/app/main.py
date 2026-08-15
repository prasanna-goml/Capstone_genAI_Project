from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.config import settings
from backend.app.api.chat import router as chat_router
from backend.app.ai.rag import RAGEngine

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: initialize RAG engine and ensure data is indexed."""
    print("[INIT] Initializing IT Helpdesk Knowledge Engine...")
    try:
        rag = RAGEngine.get_instance()
        # Check and auto-ingest documents if needed
        collection = rag.qdrant_client.get_collection(settings.COLLECTION_NAME)
        if collection.points_count == 0:
            print("[INFO] Vector collection is empty. Starting automatic initial ingestion...")
            result = rag.ingest_all_documents()
            print(f"[OK] Ingestion complete: {result['message']}")
        else:
            print(f"[OK] Qdrant collection '{settings.COLLECTION_NAME}' loaded with {collection.points_count} chunks.")
    except Exception as e:
        print(f"[WARN] Error during startup RAG init: {e}")
        try:
            rag = RAGEngine.get_instance()
            result = rag.ingest_all_documents()
            print(f"[OK] Ingestion completed after init: {result['message']}")
        except Exception as ex:
            print(f"[ERROR] Failed to ingest documents: {ex}")
            
    yield
    print("[SHUTDOWN] Shutting down IT Helpdesk API...")

app = FastAPI(
    title="IT Helpdesk Knowledge Assistant API",
    description="Lightweight RAG & Tool Calling API for Corporate IT Helpdesk Support",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend applications
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(chat_router)

@app.get("/health", summary="Service Health Check")
async def health_check():
    """Health check endpoint to verify vector DB status and LLM configuration."""
    rag_ready = False
    points_count = 0
    try:
        rag = RAGEngine.get_instance()
        col = rag.qdrant_client.get_collection(settings.COLLECTION_NAME)
        points_count = col.points_count
        rag_ready = True
    except Exception:
        rag_ready = False

    import os
    from dotenv import load_dotenv
    load_dotenv(override=True)
    groq_key = os.getenv("GROQ_API_KEY") or settings.GROQ_API_KEY

    return {
        "status": "healthy" if rag_ready else "degraded",
        "service": "it-helpdesk-api",
        "rag_ready": rag_ready,
        "indexed_chunks": points_count,
        "groq_configured": bool(groq_key),
        "groq_model": settings.GROQ_MODEL,
        "embedding_model": settings.EMBEDDING_MODEL
    }

@app.get("/", summary="Root Welcome")
async def root():
    return {
        "message": "Welcome to the IT Helpdesk Knowledge Assistant API",
        "docs_url": "/docs",
        "health_url": "/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
