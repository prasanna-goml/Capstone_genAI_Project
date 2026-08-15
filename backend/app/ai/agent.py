import os
import json
import time
from typing import List, Dict, Any, Optional
from groq import Groq

from backend.app.config import settings
from backend.app.schemas.chat import ChatMessage, SourceInfo, ToolCallInfo, ChatResponse
from backend.app.ai.tools import TOOL_DEFINITIONS, execute_tool, search_knowledge

SYSTEM_PROMPT = """You are the official Enterprise IT Helpdesk Knowledge Assistant.
Your primary role is to assist employees with IT inquiries, software access, troubleshooting, hardware policies, and developer setups.

### Strict Operating Rules:
1. **Use Tools to Find Answers**: Always invoke the relevant tool (`search_knowledge`, `list_available_topics`, or `get_document_details`) to retrieve verified corporate documentation before answering any question.
2. **Strict Grounding**: Answer ONLY using the factual information provided in the retrieved knowledge base passages. Never hallucinate, speculate, or use general external knowledge for internal company policies, server addresses, or procedures.
3. **Missing Information Fallback**: If the required information is NOT present in the retrieved documents or knowledge base, you MUST respond EXACTLY with:
   "I couldn't find this information in the knowledge base."
4. **Formatting**: Provide clear, professional, step-by-step instructions in GitHub-flavored Markdown. Bold important buttons, keys, and commands.
5. **Tone**: Courteous, concise, and helpful."""

from dotenv import load_dotenv

class HelpdeskAgent:
    def __init__(self):
        self._client: Optional[Groq] = None
        self._cached_api_key: Optional[str] = None

    def get_api_key(self) -> str:
        load_dotenv(override=True)
        return os.getenv("GROQ_API_KEY") or settings.GROQ_API_KEY

    @property
    def client(self) -> Groq:
        api_key = self.get_api_key()
        if not api_key:
            raise ValueError("GROQ_API_KEY is not configured in .env file.")
        if self._client is None or self._cached_api_key != api_key:
            self._client = Groq(api_key=api_key)
            self._cached_api_key = api_key
        return self._client

    def process_query(self, message: str, history: Optional[List[ChatMessage]] = None) -> ChatResponse:
        """Runs the tool-calling RAG agent loop with Groq LLM."""
        start_time = time.time()
        tools_used: List[ToolCallInfo] = []
        collected_sources: List[SourceInfo] = []
        
        # Build messages payload
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        
        if history:
            for h in history[-6:]: # Include last 6 turns for context
                messages.append({"role": h.role, "content": h.content})
                
        messages.append({"role": "user", "content": message})

        try:
            # First LLM Call with Tool Calling enabled
            response = self.client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=messages,
                tools=TOOL_DEFINITIONS,
                tool_choice="auto",
                temperature=0.1,
                max_tokens=1024
            )

            response_message = response.choices[0].message
            tool_calls = response_message.tool_calls

            if tool_calls:
                # Append assistant tool call initiation to messages
                messages.append(response_message)

                for tool_call in tool_calls:
                    function_name = tool_call.function.name
                    try:
                        arguments = json.loads(tool_call.function.arguments or "{}")
                    except Exception:
                        arguments = {}

                    # Execute the tool
                    result_text, raw_sources = execute_tool(function_name, arguments)

                    # Collect sources
                    for s in raw_sources:
                        collected_sources.append(
                            SourceInfo(
                                document=s.get("document", "unknown"),
                                title=s.get("title"),
                                snippet=s.get("snippet", "")[:400],
                                score=s.get("score")
                            )
                        )

                    # Summarize for tool trace
                    summary = f"Retrieved {len(raw_sources)} results" if function_name == "search_knowledge" else "Executed successfully"
                    tools_used.append(
                        ToolCallInfo(
                            tool_name=function_name,
                            arguments=arguments,
                            result_summary=summary
                        )
                    )

                    # Append tool result to conversation
                    messages.append({
                        "role": "tool",
                        "tool_call_id": tool_call.id,
                        "name": function_name,
                        "content": result_text
                    })

                # Second LLM call for grounded final synthesis
                final_response = self.client.chat.completions.create(
                    model=settings.GROQ_MODEL,
                    messages=messages,
                    temperature=0.1,
                    max_tokens=1024
                )
                answer_text = final_response.choices[0].message.content or ""
            else:
                answer_text = response_message.content or ""

        except Exception as e:
            # Fallback to local RAG search if Groq LLM is unconfigured or encounters an issue
            err_msg = str(e)
            raw_text, raw_sources = search_knowledge(message, top_k=3)
            
            # Filter strictly by confidence threshold (score >= 0.40)
            confident_sources = [s for s in raw_sources if s.get("score") is not None and s.get("score") >= 0.40]
            
            for s in confident_sources:
                collected_sources.append(
                    SourceInfo(
                        document=s.get("document", "unknown"),
                        title=s.get("title"),
                        snippet=s.get("snippet", "")[:400],
                        score=s.get("score")
                    )
                )
            
            tools_used.append(
                ToolCallInfo(
                    tool_name="search_knowledge",
                    arguments={"query": message},
                    result_summary=f"Retrieved {len(confident_sources)} matched passages"
                )
            )
            
            if confident_sources:
                top_src = confident_sources[0]
                answer_text = (
                    f"### {top_src.get('title', 'Corporate Policy')}\n\n"
                    f"{top_src.get('snippet', '')}\n\n"
                )
                if len(confident_sources) > 1:
                    answer_text += f"**Additional Context ({confident_sources[1].get('document', '')}):**\n\n{confident_sources[1].get('snippet', '')}\n\n"
                
                if "GROQ_API_KEY is not configured" in err_msg:
                    answer_text += "> 💡 *Tip: Add your `GROQ_API_KEY` in `.env` to enable full conversational LLM reasoning and multi-turn tool calling.*"
                else:
                    answer_text += f"> 💡 *Note: Groq LLM encountered an issue ({err_msg[:80]}). Displaying grounded vector knowledge.*"
            else:
                answer_text = "I couldn't find this information in the knowledge base."

        # Deduplicate sources by document name + snippet
        unique_sources: List[SourceInfo] = []
        seen = set()
        for src in collected_sources:
            key = (src.document, src.snippet[:60])
            if key not in seen:
                seen.add(key)
                unique_sources.append(src)

        # If answer is strictly the fallback, clear sources if irrelevant
        if "I couldn't find this information in the knowledge base" in answer_text:
            # Filter only high-confidence if any
            unique_sources = [s for s in unique_sources if s.score and s.score >= 0.7]

        processing_time = round((time.time() - start_time) * 1000, 2)

        return ChatResponse(
            answer=answer_text,
            sources=unique_sources,
            tools_used=tools_used,
            processing_time_ms=processing_time
        )
