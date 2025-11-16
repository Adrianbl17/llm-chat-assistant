LLM Chat Assistant

FastAPI backend + React (Vite + TS) frontend. Sends a prompt to the API and returns one reply. No server‑side history.

## Setup

- Requirements: Python 3.10+, Node 18+, `OPENAI_API_KEY`.
- Create `backend/.env`:

```bash
OPENAI_API_KEY=your_api_key_here
```

## Run backend

```bash
cd backend
uv venv --python 3.12
uv pip install fastapi uvicorn python-dotenv openai pydantic

# From project root:
python -m uvicorn backend.app.main:app --reload
# Or from backend/:
python -m uvicorn app.main:app --reload
```

API: `POST /chat` with `{ "message": "..." }` → `{ "response": "..." }`  
URL: `http://localhost:8000`

## Run frontend

```bash
cd frontend
npm install
npm run dev
```
Open Vite URL (e.g., `http://localhost:5173`) and set “Backend URL” to `http://localhost:8000`.

## Troubleshooting

- Failed to fetch: ensure backend is running and URL matches exactly.
- CORS: allowed for local dev ports (5173/3000).
- Import error: start with the correct module path shown above.
- 401/500: check `OPENAI_API_KEY` in `backend/.env`, then restart backend.

