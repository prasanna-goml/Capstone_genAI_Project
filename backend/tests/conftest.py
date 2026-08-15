import pytest
import shutil
import tempfile
from pathlib import Path
from backend.app.config import settings
from backend.app.ai.rag import RAGEngine

@pytest.fixture(scope="session", autouse=True)
def setup_test_qdrant():
    # Create isolated temp directory for test vector store
    temp_dir = tempfile.mkdtemp(prefix="qdrant_test_")
    original_path = settings.QDRANT_PATH
    settings.QDRANT_PATH = temp_dir
    
    # Reset singleton instance
    RAGEngine._instance = None
    
    yield
    
    # Cleanup
    RAGEngine._instance = None
    settings.QDRANT_PATH = original_path
    try:
        shutil.rmtree(temp_dir, ignore_errors=True)
    except Exception:
        pass
