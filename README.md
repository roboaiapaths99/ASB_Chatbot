# ASB AI Chatbot

FastAPI backend and static frontend for the ASB guided numerology chatbot.

## Project Structure

- `backend/` - FastAPI app, chat API, services, and RAG utilities.
- `frontend/` - Static HTML/CSS/JavaScript chatbot widget.
- `knowledge_base/` - Markdown content used by the RAG pipeline.
- `prompts/` - Agent and system prompts.
- `docs/` - Website audit, crawler, and documentation utilities.

## Setup

1. Create and activate a virtual environment.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies.

```powershell
pip install -r requirements.txt
```

3. Configure environment variables.

```powershell
Copy-Item backend\.env.example backend\.env
```

Then set `GEMINI_API_KEY` in `backend/.env`.

## Run Locally

Start the backend:

```powershell
cd backend
uvicorn main:app --reload
```

Open `frontend/index.html` in a browser. The frontend expects the backend at `http://127.0.0.1:8000`.

## Tests

Run the current backend chat-flow test:

```powershell
pytest backend/test_chat_flow.py
```

## RAG Index

The Chroma database is treated as local runtime output and is ignored by Git. Rebuild it when needed:

```powershell
cd backend\rag
python vector_store.py
```

## GitHub Notes

The repository intentionally ignores local secrets, runtime lead data, generated Python caches, and Chroma database files. Commit source files, docs, prompts, and knowledge-base markdown.
