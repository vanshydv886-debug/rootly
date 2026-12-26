# Rootly: find the root cause of customer complaints

Businesses get hundreds of complaints ("the shoe sole peeled off", "payment failed", "refund is late").
Reading them one by one hides the pattern. **Rootly groups complaints into categories, counts them, and uses an LLM to explain the root cause and what to fix first.**

> Example: 7 complaints say *"sole detaches within months"* → the dashboard shows it as the #1 root cause → AI recommends *"audit the shoe-glue supplier"*.

**Stack:** React (frontend) · FastAPI + SQLite (backend, all Python) · Groq LLM (free) · Vercel + Render (free hosting)

---

## Architecture

```
┌────────────────────┐   HTTPS + JSON   ┌─────────────────────────┐   API call   ┌───────────┐
│  React frontend    │ ───────────────▶ │  FastAPI backend        │ ───────────▶ │ Groq LLM  │
│  (Vercel)          │ ◀─────────────── │  (Render)               │ ◀─────────── │ (free)    │
└────────────────────┘                  │         │               │              └───────────┘
                                        │         ▼               │
                                        │   SQLite database       │
                                        │ (users, complaints)     │
                                        └─────────────────────────┘
```

The browser never sees the Groq key. Only the backend talks to the LLM.

## Folder structure

```
backend/
├── app/
│   ├── main.py            # starts the app, CORS, connects the routes
│   ├── config.py          # reads environment variables
│   ├── db.py              # SQL schema, DB connection, loads sample data
│   ├── auth.py            # password hashing + login tokens (JWT)
│   ├── schemas.py         # shapes of incoming requests (validation)
│   ├── routes/
│   │   ├── auth.py        # POST /auth/signup, /auth/login
│   │   └── complaints.py  # GET /stats, GET+POST /complaints, POST /insights
│   └── services/
│       ├── llm.py         # generic "call Groq, get JSON back"
│       └── ai.py          # the 2 AI jobs: categorize, find root causes
├── data/sample_complaints.json   # 35 sample complaints loaded on first start
└── requirements.txt

frontend/src/
├── main.jsx, App.jsx      # entry + the 4 routes
├── api/client.js          # the ONLY file that calls the backend
├── theme.js               # light/dark mode
├── pages/                 # Landing, Auth (login + signup), Dashboard
└── components/            # Navbar, Tilt (3D effect), Charts
```

**Rule of the codebase:** each layer only talks to the next one down.
`routes` (HTTP) → `services` (logic / AI) → `db` (SQL). Easy to read, easy to change.

## Database (2 tables)

| users | complaints |
|---|---|
| id, name, email (unique), password_hash | id, product, text, category, root_cause, created_at |

The dashboard numbers are plain SQL in [backend/app/routes/complaints.py](backend/app/routes/complaints.py), for example:
```sql
SELECT root_cause, category, COUNT(*) AS count FROM complaints
GROUP BY root_cause, category ORDER BY count DESC LIMIT 6
```

## API

| Method | Path | What it does | Login needed |
|---|---|---|---|
| POST | `/auth/signup` | create account, returns token | no |
| POST | `/auth/login` | log in, returns token | no |
| GET | `/stats` | totals by category / product / root cause / month (SQL `GROUP BY`) | yes |
| GET | `/complaints` | latest 50 complaints | yes |
| POST | `/complaints` | AI picks the category + root cause, then saves it | yes |
| POST | `/insights` | AI explains root causes for one category | yes |
| GET | `/health` | health check | no |

Interactive docs: `http://localhost:8000/docs`

## Run locally

Needs Python 3.11+, Node 20+, and a free key from https://console.groq.com/keys

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate              # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env             # then paste your GROQ_API_KEY
uvicorn app.main:app --reload      # http://localhost:8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev                        # http://localhost:5173
```
Sign up, and the dashboard opens with sample data. The AI features (adding a complaint, clicking a category) need the Groq key.

## Deploy (free)

**Backend → Render:** New → Blueprint → pick this repo (reads `render.yaml`). Set `GROQ_API_KEY` and `ALLOWED_ORIGINS` (your Vercel URL).
**Frontend → Vercel:** Import the repo, set *Root Directory* = `frontend`, add env `VITE_API_URL` = your Render URL.

Notes: Render's free tier sleeps when idle (first request can take ~30-60s) and its disk resets on redeploy. That is fine for demo data, since the sample complaints reload automatically. For permanent storage later, switch SQLite to a free Postgres (Neon/Supabase).

## Configuration

| Variable | Where | Purpose |
|---|---|---|
| `GROQ_API_KEY` | backend | LLM access (required for AI features) |
| `GROQ_MODEL` | backend | default `llama-3.3-70b-versatile` |
| `JWT_SECRET` | backend | signs login tokens |
| `ALLOWED_ORIGINS` | backend | frontend URL(s) allowed by CORS |
| `VITE_API_URL` | frontend | backend URL (default `http://localhost:8000`) |

## What you can learn from this project

- **SQL:** `GROUP BY`, `COUNT`, `strftime` for monthly trends, parameterized queries (`?`) that prevent SQL injection
- **Python/FastAPI:** routers, dependency injection (`Depends`), request validation, async
- **Auth:** password hashing with scrypt, JWT tokens
- **LLM engineering:** prompts that force JSON output, validating model output before trusting it
- **React:** routing, state, effects, a reusable 3D `Tilt` component, CSS-variable theming

## Next ideas
Upload complaints from CSV · per-company workspaces · weekly email report · Postgres · tests for `services/ai.py`
