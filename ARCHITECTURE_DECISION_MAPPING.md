# 🛡️ Enterprise AI-Powered IT Helpdesk Assistant
## Architectural Decision Mapping One-Pager

**Project Name:** Enterprise AI-Powered IT Helpdesk Assistant  
**Target Architecture:** Autonomous Tool-Calling RAG + Embedded Qdrant Vector Store + FastEmbed Local ONNX + Strict Grounding Guardrails + React/Vite Glassmorphism Dashboard  
**Primary Dataset:** Corporate IT Operations & Policy Manuals (Markdown & PDF Guides across Network, Hardware, DevTools, Security, and Wi-Fi)

---

### 0 · Decision Gate

| Tech Component | Decision | Reasoning & Justification |
| :--- | :--- | :--- |
| **RAG** | **YES (Core Architecture)** | Corporate policies, VPN endpoints, and software catalogues change frequently. Vector embeddings + semantic cosine retrieval dynamically ground responses in verified corporate manuals without model re-training or hallucination. |
| **Agentic AI** | **YES (Applied)** | Groq function calling allows the LLM to autonomously decide whether to search semantic vector passages (`search_knowledge`), list categories (`list_available_topics`), or inspect full manuals (`get_document_details`) prior to answering. |
| **Fine-Tuning** | **DEFERRED (v1.1)** | Prompt engineering combined with top-k vector chunk retrieval and strict grounding rules achieves high factual accuracy out of the box with zero training cost, zero GPU overhead, and instant policy updates. |
| **Distillation** | **NOT NEEDED** | Groq Llama-3.3-70B offers fast inference latency (~500–800ms) with high instruction-following and tool-calling capabilities. Edge model distillation is unnecessary for interactive web sessions. |

---

### 1 · RAG (Knowledge Base & Vector Architecture)

| Component | Choice | Reason & Justification |
| :--- | :--- | :--- |
| **Chunking Strategy** | **Semantic Section & Paragraph Chunking (500 tokens, 80 overlap)** | Respects Markdown headers (`#`, `##`) and paragraph boundaries to keep step-by-step IT troubleshooting workflows coherent and self-contained within single chunks. |
| **Vector DB & Indexing** | **Embedded Local Qdrant (Cosine Distance, 384 dims)** | Zero-Docker, zero-infrastructure deployment. Embedded storage runs natively on disk with instant persistence and sub-10ms vector lookups. |
| **Embedding Model** | **Local FastEmbed (`BAAI/bge-small-en-v1.5`)** | Runs via CPU-optimized ONNX runtime with zero external API calls, zero latency cost, and high retrieval accuracy on technical corpora. |
| **Generation Output Style** | **GitHub-Flavored Markdown + Source Citations + Match Scores** | Step-by-step formatting with bolded UI elements, copyable CLI commands, exact file citations (e.g., `vpn_guide.md`), and percentage match badges. |

---

### 2 · Agentic AI & Execution Engine

| Component | Choice | Reason & Justification |
| :--- | :--- | :--- |
| **Model Routing** | **Groq Llama-3.3-70B Versatile** | Fast tool-calling latency, strong JSON schema adherence for function dispatch, and consistent compliance with strict negative constraints. |
| **Tool Risk & Gates** | **Low-to-Medium Risk (Read-Only Knowledge Retrieval)** | All tools are read-only (`search_knowledge`, `list_available_topics`, `get_document_details`), preventing accidental data mutation or system risk. |
| **Zero-Hallucination Guard** | **Strict Knowledge Boundary Rule** | If vector search score is below threshold or info is absent, the agent must output: *"I couldn't find this information in the knowledge base."* |
| **Memory Type** | **Sliding Window (Last 6 Turns)** | Keeps multi-turn context active (e.g., follow-up questions) while keeping prompt tokens bounded and cost minimal. |
| **Fallback Loop** | **Local Vector Retrieval Fallback** | If Groq API is unconfigured or rate-limited, the system falls back to direct local Qdrant cosine search so the app remains functional. |

---

### 3 · Fine-Tuning Assessment

- **Assessment Status:** Deferred (v1.1)
- **Baseline Evidence & Justification:** Combining FastEmbed vector search with strict system prompt constraints delivers accurate, grounded step-by-step troubleshooting without hallucinating. Fine-tuning will only be evaluated if proprietary company jargon or acronyms fail standard tokenization.

---

### 4 · Model Distillation & Compression

- **Assessment Status:** Not Needed for v1
- **Cost & Latency Target Metrics:** Cloud-accelerated Groq LPU inference processes tool calls and grounded answers in under 1 second. Embedding inference is already quantized and distilled via local ONNX runtime (`bge-small-en-v1.5`), requiring less than 150 MB of memory.

---

### 5 · Operational Framework (LLMOps)

| Component | Choice | Reason & Justification |
| :--- | :--- | :--- |
| **Serving & Deployment** | **FastAPI Backend + React 18 / Vite Frontend** | High-performance asynchronous REST API with automatic Swagger docs, paired with a responsive TypeScript glassmorphic web dashboard. |
| **Observability Stack** | **Real-Time Tool Execution Trace & Millisecond Metrics** | UI displays active tool call names, query arguments, latency in milliseconds, and indexed chunk counts directly on each message bubble. |
| **Knowledge Management** | **One-Click Re-indexing Endpoint (`POST /api/ingest`)** | Auto-scans the `/data` folder on startup or via the frontend sync button to rebuild Qdrant vector embeddings whenever policies update. |
| **Cost Optimization** | **Local Embeddings + Short Context Prompting** | Zero embedding API cost (runs 100% locally on FastEmbed) and capped output tokens (`max_tokens=1024`) keep Groq LLM API utilization low. |
