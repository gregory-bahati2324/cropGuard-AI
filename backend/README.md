# CropGuard AI — backend

FastAPI service behind the CropGuard web app. Two-stage detector (crop →
disease) collapsed into one flat prediction, plus offline-safe knowledge
docs and an LLM-backed advisory chat.

## Setup

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

Copy your trained weights into `models/` — see `models/PUT_MODELS_HERE.txt`
for the exact filenames expected. The server boots fine without them; it
just reports them as unavailable (`GET /health`) and `POST /predict`
returns a clear 503 until they're in place.

Set at least one LLM key for `/advisory-chat` to work (Claude is tried
first, Gemini second):

```bash
export ANTHROPIC_API_KEY=sk-ant-...
export GOOGLE_API_KEY=...          # optional fallback
```

Run it:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

`--host 0.0.0.0` matters if you're testing from a phone on the same wifi —
by default uvicorn only accepts connections from the same machine.

## Endpoints

| Method | Path                | Purpose                                              |
|--------|---------------------|-------------------------------------------------------|
| GET    | `/health`           | Model + LLM key status                                |
| POST   | `/predict`          | multipart `file` → `{label, crop, confidence}`        |
| GET    | `/knowledge-version`| `{version, updated_at}` for cache-sync checks          |
| GET    | `/knowledge-docs`   | Full offline reference doc set                        |
| POST   | `/advisory-chat`    | `{label, question?, language}` → farmer-friendly answer|

`/predict` only recognizes **maize** and **bean** right now
(`CROPGUARD_SUPPORTED_CROPS` in `app/config.py`). If the crop detector
sees a banana leaf, or anything else, it returns a 422 with a clear
message rather than guessing — the crop detector itself still knows about
banana so that message can name it specifically. Add banana back once
`banana_disease_detector.pt` and its class names are ready.

## Config

All of `app/config.py` is overridable via environment variables — see the
comments in that file (models dir, confidence threshold, supported crops,
CORS origins, LLM model names/timeout).
