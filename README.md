# 🛡️ Enterprise AI-Powered IT Helpdesk Assistant

A lightweight, enterprise-grade AI Helpdesk Knowledge Assistant leveraging **Retrieval-Augmented Generation (RAG)**, **LLM Tool Calling**, and strict **Knowledge Base Grounding**.

Built with **FastAPI**, **React + Vite + TypeScript**, **Tailwind CSS**, **Groq (Llama-3.3-70B)**, **FastEmbed**, and a local embedded **Qdrant Vector Database**.

---

## 🌟 Key Highlights

- **⚡ Strict Grounding & Zero Hallucinations**: Answers are strictly derived from verified corporate documentation. If an answer cannot be found in the knowledge base, the assistant cleanly states: *"I couldn't find this information in the knowledge base."*
- **🛠️ Autonomous Tool Calling**: The AI uses Groq function calling to autonomously choose between:
  1. `search_knowledge(query, top_k)`: Performs semantic cosine similarity search against Qdrant vector store.
  2. `list_available_topics()`: Lists all indexed corporate IT guides and summaries.
  3. `get_document_details(document_name)`: Retrieves full guide contents for inspection.
- **📚 Source Citations & Match Scores**: Every answer displays the exact source documents referenced (e.g., `vpn_guide.md`, `laptop_policy.md`) along with relevance match percentages.
- **🚀 Zero Docker / Zero Heavy Infrastructure**: Embedded local Qdrant file storage + local FastEmbed ONNX models. No external database server required.
- **💎 Glassmorphism UI**: Modern blue/white glassmorphic dashboard with interactive suggested questions, real-time tool execution traces, and full document modals.

---

## 🏗️ Architecture

```text
User Question (React + Vite Dashboard)
               │
               ▼
   FastAPI Server (/api/chat)
               │
               ▼
Groq LLM (llama-3.3-70b-versatile)
   ├── Decides tool to invoke
   └── Calls search_knowledge / list_available_topics / get_document_details
               │
               ▼
 FastEmbed (BAAI/bge-small-en-v1.5) ──► Qdrant Local Vector DB (Cosine Similarity)
               │
               ▼
  Retrieved Context Chunks (Top-K)
               │
               ▼
Groq Grounded Synthesis (Strict KB Constraint)
               │
               ▼
Answer + Sources (Citations) + Tool Execution Trace
```

---

## 📂 Knowledge Base Documents

The system comes pre-loaded with realistic corporate IT manuals in `data/`:

| Document | Category | Key Topics Covered |
| :--- | :--- | :--- |
| `vpn_guide.md` | Network & Remote Access | Cisco AnyConnect, regional gateways, 2FA MFA reset, DNS flushing |
| `laptop_policy.md` | Hardware & Assets | Standard hardware, 3-year refresh cycle, 14-day loaner duration, offboarding |
| `git_setup.md` | Developer Tools | GitHub Enterprise, Ed25519 SSH keys, mandatory GPG/SSH commit signing |
| `wifi_troubleshooting.md` | Wireless Connectivity | Corp-Secure 802.1X, certificate reinstallation, `ipconfig /flushdns`, MAC randomization |
| `software_policy.md` | Software & Security | Pre-approved catalog, Jira request workflow, 4-hr PIM admin rights, prohibited software |

*Supports both `.md` and `.pdf` documents via `PyPDF`.*

---

## 🚀 Quickstart Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- Groq API Key (Get a free key from [console.groq.com](https://console.groq.com/keys))

---

### Step 1: Clone and Configure Environment

```bash
# Clone the repository and navigate into it
cd ai-helpdesk

# Copy environment template
cp .env.example .env

# Edit .env and add your Groq API Key:
# GROQ_API_KEY=gsk_your_actual_api_key_here
```

---

### Step 2: Backend Setup

```bash
# 1. Install Python dependencies
pip install -r backend/requirements.txt

# 2. Ingest & index the knowledge base documents into Qdrant
python scripts/ingest_documents.py

# 3. Start the FastAPI backend server
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend will be running at `http://localhost:8000`.
Interactive API documentation available at `http://localhost:8000/docs`.

---

### Step 3: Frontend Setup

In a new terminal:

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Start Vite development server
npm run dev
```

Open `http://localhost:5173` in your web browser.

---

## 🧪 Running Automated Tests

Run the backend test suite with `pytest`:

```bash
# Run all unit and integration tests
pytest backend/tests -v
```

Tests cover:
- Singleton RAG engine initialization & embedding generation
- Text and Markdown chunking with overlap
- Qdrant similarity search and document retrieval
- Tool definitions and execution dispatchers
- FastAPI endpoints (`/health`, `/api/topics`, `/api/documents/{name}`, `/api/chat`)

---

## 💡 Example Queries to Try

| Question | Expected Behavior | Source Cited |
| :--- | :--- | :--- |
| *"How do I reset my VPN password?"* | Step-by-step SSO reset instructions via `id.company.com` | `vpn_guide.md` |
| *"What should I do if my laptop is not connecting to Wi-Fi?"* | Network reset, DNS flush, enterprise certificate re-install | `wifi_troubleshooting.md` |
| *"What is the process for requesting software installation?"* | 4-step workflow: Jira Service Desk, Manager approval, SecOps review, MDM deploy | `software_policy.md` |
| *"How many days can I keep a company laptop?"* | 14 calendar days for loaner laptops; full tenure for assigned primary devices | `laptop_policy.md` |
| *"Show me the steps to configure Git."* | Global username/email, Ed25519 SSH keys, mandatory commit signing | `git_setup.md` |
| *"What is the weather on Jupiter?"* (Out-of-scope) | Fallback: *"I couldn't find this information in the knowledge base."* | None |

---

## 🛠️ API Reference

### `POST /api/chat`
Ask an IT question with RAG retrieval and tool calling.
```json
{
  "message": "How do I reset my VPN password?",
  "history": []
}
```

### `GET /api/topics`
Returns list of all available documentation guides and categories.

### `GET /api/documents/{document_name}`
Returns complete Markdown text content of a specified document.

### `POST /api/ingest`
Re-scans `data/` and re-indexes vector embeddings in Qdrant.

### `GET /health`
Returns backend health, vector collection count, and model configuration.

---

## 📜 License
MIT License. Created for enterprise IT Helpdesk demonstration.
