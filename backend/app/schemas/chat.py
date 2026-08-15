from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    role: str = Field(..., description="Role of the speaker: user, assistant, or system")
    content: str = Field(..., description="Text content of the message")

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="The user's helpdesk question")
    history: Optional[List[ChatMessage]] = Field(default_factory=list, description="Recent conversation history")

class SourceInfo(BaseModel):
    document: str = Field(..., description="Source document filename, e.g., vpn_guide.md")
    title: Optional[str] = Field(None, description="Document or section title")
    snippet: str = Field(..., description="Relevant text chunk snippet")
    score: Optional[float] = Field(None, description="Similarity score (0 to 1)")

class ToolCallInfo(BaseModel):
    tool_name: str = Field(..., description="Name of the invoked tool")
    arguments: Dict[str, Any] = Field(default_factory=dict, description="Arguments passed to the tool")
    result_summary: str = Field(..., description="Short summary or output of the tool execution")

class ChatResponse(BaseModel):
    answer: str = Field(..., description="The AI assistant's grounded answer")
    sources: List[SourceInfo] = Field(default_factory=list, description="Documents and snippets cited")
    tools_used: List[ToolCallInfo] = Field(default_factory=list, description="Tools invoked during generation")
    processing_time_ms: float = Field(0.0, description="End-to-end processing time in milliseconds")

class TopicItem(BaseModel):
    document_name: str = Field(..., description="Filename of the knowledge base document")
    title: str = Field(..., description="Human-readable title of the document")
    category: str = Field(..., description="Category tag e.g. Network, Hardware, Policy, DevTools")
    summary: str = Field(..., description="Brief 1-2 sentence description of contents")
    sections: List[str] = Field(default_factory=list, description="Key sections covered in the document")

class TopicsResponse(BaseModel):
    total_topics: int
    topics: List[TopicItem]

class DocumentDetailResponse(BaseModel):
    document_name: str
    title: str
    content: str
    total_characters: int

class IngestResponse(BaseModel):
    status: str
    total_documents: int
    total_chunks: int
    message: str
