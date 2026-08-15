export interface SourceInfo {
  document: string;
  title?: string;
  snippet: string;
  score?: number;
}

export interface ToolCallInfo {
  tool_name: string;
  arguments: Record<string, any>;
  result_summary: string;
}

export interface MessageType {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: SourceInfo[];
  tools_used?: ToolCallInfo[];
  processing_time_ms?: number;
  timestamp: string;
}

export interface TopicItem {
  document_name: string;
  title: string;
  category: string;
  summary: string;
  sections: string[];
}

export interface DocumentDetail {
  document_name: string;
  title: string;
  content: string;
  total_characters: number;
}

export interface HealthStatus {
  status: string;
  service: string;
  rag_ready: boolean;
  indexed_chunks: number;
  groq_configured: boolean;
  groq_model: string;
  embedding_model: string;
}
