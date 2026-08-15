import pytest
from backend.app.ai.tools import (
    search_knowledge, 
    list_available_topics, 
    get_document_details, 
    execute_tool,
    TOOL_DEFINITIONS
)

def test_tool_definitions_structure():
    assert len(TOOL_DEFINITIONS) == 3
    tool_names = [t["function"]["name"] for t in TOOL_DEFINITIONS]
    assert "search_knowledge" in tool_names
    assert "list_available_topics" in tool_names
    assert "get_document_details" in tool_names

def test_search_knowledge_tool():
    text, sources = search_knowledge("laptop loaner duration", top_k=2)
    assert "laptop" in text.lower() or "loaner" in text.lower()
    assert len(sources) > 0
    assert any("laptop_policy" in s["document"] for s in sources)

def test_list_available_topics_tool():
    text, sources = list_available_topics()
    assert "Available IT Helpdesk Knowledge Base Topics" in text
    assert len(sources) >= 5

def test_get_document_details_tool():
    text, sources = get_document_details("git_setup.md")
    assert "Enterprise Git Configuration" in text or "Git" in text
    assert len(sources) == 1
    assert sources[0]["document"] == "git_setup.md"

def test_execute_tool_dispatcher():
    # Test dispatching search_knowledge
    res_text, sources = execute_tool("search_knowledge", {"query": "Git commit signing", "top_k": 2})
    assert len(sources) > 0
    
    # Test dispatching list_available_topics
    res_text, sources = execute_tool("list_available_topics", {})
    assert len(sources) >= 5

    # Test unknown tool
    res_text, sources = execute_tool("invalid_tool", {})
    assert "Unknown tool" in res_text
    assert len(sources) == 0
