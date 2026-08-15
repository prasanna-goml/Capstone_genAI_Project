import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Base directory paths
BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
DEFAULT_DATA_DIR = str(PROJECT_ROOT / "data")
DEFAULT_QDRANT_PATH = str(BACKEND_DIR / "qdrant_storage")

class Settings(BaseSettings):
    # API & LLM
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    
    # Vector Database & Embeddings
    QDRANT_PATH: str = DEFAULT_QDRANT_PATH
    COLLECTION_NAME: str = "it_helpdesk_docs"
    EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"
    
    # Document storage
    DATA_DIR: str = DEFAULT_DATA_DIR
    
    # Search parameters
    TOP_K: int = 4
    SCORE_THRESHOLD: float = 0.35
    
    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True
    
    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
