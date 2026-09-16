# CropGuard AI — web app

A React + TypeScript + Vite + Tailwind rewrite of the CropGuard AI mobile
app, talking to a FastAPI backend. Currently diagnoses **maize** and
**bean** leaves (banana detection is stubbed out until a trained model is
ready — see `backend/models/PUT_MODELS_HERE.txt`).

```
cropguard-web/
├── backend/    FastAPI service: /predict, /knowledge-*, /advisory-chat
└── frontend/   React + TS + Vite + Tailwind app
```

## Quick start

**1. Backend**

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# drop trained weights into models/ — see models/PUT_MODELS_HERE.txt
export ANTHROPIC_API_KEY=sk-ant-...   # powers the chatbot; see below if you skip this
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**2. Frontend**

```bash
cd frontend
npm install
cp .env.example .env   # defaults to http://localhost:8000, edit if needed
npm run dev
```

Open the URL Vite prints (typically http://localhost:5173).

## What works right now, out of the box

- The full UI: landing → home (camera/gallery) → result → chat, in
  English and Swahili, all keyboard/screen-reader friendly.
- Offline-safe behavior: knowledge docs cache to `localStorage` and are
  used automatically if `/advisory-chat` is unreachable.
- The backend boots and responds correctly even with **no model weights
  and no LLM key set** — `/predict` returns a clear 503, and
  `/advisory-chat` returns a clear 502 that the frontend catches and
  falls back to the offline reference doc for that diagnosis.

## What you need to add for it to be fully live

1. **Model weights** — `crop_detector.pt`, `maize_disease_detector.pt`,
   `bean_disease_detector.pt` in `backend/models/`. See
   `backend/models/PUT_MODELS_HERE.txt` for the exact class-index
   mapping each one needs to match.
2. **An LLM key** for the chatbot/explanations —
   `ANTHROPIC_API_KEY` (used first) and/or `GOOGLE_API_KEY` (fallback).
   Without either, the app still works: it just always shows the offline
   reference doc instead of a fresh AI explanation, and follow-up chat
   questions show "needs an internet connection."
3. *(Optional)* Real sample photos at `frontend/public/samples/` — see
   the README there. Without them the landing page shows a small leaf
   icon placeholder instead of a photo.

## Testing on a phone over wifi

Same idea as the original app: the backend must listen on `0.0.0.0`
(the `uvicorn` command above already does), and the frontend's
`VITE_API_BASE_URL` must point at your computer's LAN IP rather than
`localhost`, e.g.:

```
VITE_API_BASE_URL=http://192.168.1.42:8000
```

Then open your computer's LAN IP + Vite's port (e.g.
`http://192.168.1.42:5173`) on the phone's browser. The in-app camera
uses `getUserMedia`, which requires either `localhost` or HTTPS in most
mobile browsers — for wifi testing over plain HTTP, use the **Upload
from Gallery** button instead, or serve the frontend over HTTPS
(e.g. via a tunnel like `ngrok`) once you're past local testing.

## Deploying

- Backend: any host that runs a Python ASGI app (Render, Railway, Fly.io,
  etc.) works — just set the env vars above and mount your model files.
- Frontend: `npm run build` produces `frontend/dist/`, a static site —
  deploy it anywhere static (Netlify, Vercel, Cloudflare Pages, or
  behind the same server as the backend). Set `VITE_API_BASE_URL` to the
  backend's real HTTPS URL at build time.
