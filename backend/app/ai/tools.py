import json
from typing import Dict, Any, List, Tuple
from backend.app.ai.rag import RAGEngine

# Tool definitions in Groq/OpenAI compatible JSON Schema format
TOOL_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "search_knowledge",
            "description": "Searches the internal IT helpdesk knowledge base for relevant policy chunks, troubleshooting steps, and configurations matching a query.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The search query (e.g., 'VPN password reset steps', 'Wi-Fi connection error', 'laptop return days', 'Git commit signing')."
                    },
                    "top_k": {
                        "type": "integer",
                        "description": "Number of top matching document passages to retrieve (default is 3).",
                        "default": 3
                    }
                },
                "required": ["query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "list_available_topics",
            "description": "Returns a summary list of all available IT policy guides, technical manuals, and categories currently indexed in the knowledge base.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_document_details",
            "description": "Retrieves the full content and section breakdown of a specific IT helpdesk document by filename.",
            "parameters": {
                "type": "object",
                "properties": {
                    "document_name": {
                        "type": "string",
                        "description": "The filename of the document (e.g., 'vpn_guide.md', 'laptop_policy.md', 'git_setup.md', 'wifi_troubleshooting.md', 'software_policy.md')."
                    }
                },
                "required": ["document_name"]
            }
        }
    }
]

def search_knowledge(query: str, top_k: int = 3) -> Tuple[str, List[Dict[str, Any]]]:
    """Execute vector similarity search across indexed IT documentation."""
    rag = RAGEngine.get_instance()
    results = rag.search_similar_chunks(query=query, top_k=top_k)
    
    if not results:
        return "No relevant IT knowledge base passages found for this query.", []

    formatted_passages = []
    for idx, r in enumerate(results, 1):
        formatted_passages.append(
            f"[Source {idx}: {r['document']} | Title: {r['title']} | Relevance Score: {r['score']}]\n"
            f"{r['snippet']}\n"
        )
    
    result_text = "\n---\n".join(formatted_passages)
    return result_text, results

def list_available_topics() -> Tuple[str, List[Dict[str, Any]]]:
    """List all available documents, categories, and titles."""
    rag = RAGEngine.get_instance()
    topics = rag.get_available_topics()
    
    if not topics:
        return "Knowledge base is currently empty or no documents were found.", []

    topic_lines = ["Available IT Helpdesk Knowledge Base Topics:"]
    for t in topics:
        topic_lines.append(
            f"- **{t['title']}** (`{t['document_name']}`) [{t['category']}]: {t['summary']}"
        )
    
    sources = [{"document": t["document_name"], "title": t["title"], "snippet": t["summary"], "score": 1.0} for t in topics]
    return "\n".join(topic_lines), sources

def get_document_details(document_name: str) -> Tuple[str, List[Dict[str, Any]]]:
    """Get full document contents."""
    rag = RAGEngine.get_instance()
    details = rag.get_document_details(document_name)
    
    if not details:
        return f"Document '{document_name}' was not found in the knowledge base.", []

    result_text = f"# Document: {details['title']} ({details['document_name']})\n\n{details['content']}"
    sources = [{
        "document": details["document_name"],
        "title": details["title"],
        "snippet": details["content"][:300] + "...",
        "score": 1.0
    }]
    return result_text, sources

def execute_tool(tool_name: str, arguments: Dict[str, Any]) -> Tuple[str, List[Dict[str, Any]]]:
    """Dispatches tool execution by name and returns (result_text, sources)."""
    if tool_name == "search_knowledge":
        query = arguments.get("query", "")
        top_k = arguments.get("top_k", 3)
        return search_knowledge(query=query, top_k=top_k)
    elif tool_name == "list_available_topics":
        return list_available_topics()
    elif tool_name == "get_document_details":
        document_name = arguments.get("document_name", "")
        return get_document_details(document_name=document_name)
    else:
        return f"Unknown tool: {tool_name}", []
