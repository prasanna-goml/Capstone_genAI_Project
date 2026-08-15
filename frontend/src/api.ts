import { HealthStatus, TopicItem, DocumentDetail, SourceInfo, ToolCallInfo } from './types';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export interface ChatResponsePayload {
  answer: string;
  sources: SourceInfo[];
  tools_used: ToolCallInfo[];
  processing_time_ms: number;
}

export async function checkHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch(`${API_BASE}/health`, { method: 'GET' });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    return await res.json();
  } catch (err) {
    return {
      status: 'offline',
      service: 'it-helpdesk-api',
      rag_ready: false,
      indexed_chunks: 0,
      groq_configured: false,
      groq_model: 'unavailable',
      embedding_model: 'unavailable'
    };
  }
}

export async function fetchTopics(): Promise<TopicItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/topics`);
    if (!res.ok) throw new Error('Failed to fetch topics');
    const data = await res.json();
    return data.topics || [];
  } catch (err) {
    console.error('Error fetching topics:', err);
    return [];
  }
}

export async function fetchDocument(documentName: string): Promise<DocumentDetail | null> {
  try {
    const res = await fetch(`${API_BASE}/api/documents/${encodeURIComponent(documentName)}`);
    if (!res.ok) throw new Error('Document not found');
    return await res.json();
  } catch (err) {
    console.error('Error fetching document:', err);
    return null;
  }
}

export async function sendChatMessage(
  message: string, 
  history: Array<{ role: string; content: string }> = []
): Promise<ChatResponsePayload> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history })
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Server responded with ${res.status}`);
  }

  return await res.json();
}

export async function triggerReingest(): Promise<{ status: string; message: string; total_chunks: number }> {
  const res = await fetch(`${API_BASE}/api/ingest`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to trigger ingestion');
  return await res.json();
}
