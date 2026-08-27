# Deploy LAND-Pulse on Vercel

Monorepo with **Next.js frontend** and **FastAPI backend** using [Vercel multi-service routing](https://vercel.com/docs).

## Architecture

```
landpulse.vercel.app/
├── /                    → Next.js frontend
└── /api/backend/*       → FastAPI backend (Python)
```

Configured in root [`vercel.json`](../vercel.json).

## Prerequisites

1. [Vercel account](https://vercel.com)
2. **PostgreSQL** with pgvector (recommended: [Neon](https://neon.tech) or [Supabase](https://supabase.com))
3. GitHub repo: https://github.com/LukViper/LandPulse

## Deploy Steps

1. Import **LukViper/LandPulse** on Vercel
2. Vercel detects `vercel.json` and creates two services:
   - `frontend` (Next.js, root: `frontend/`)
   - `backend` (Python, root: `backend/`)
3. Set environment variables (Project Settings → Environment Variables):

### Backend service

| Variable | Example |
|----------|---------|
| `DATABASE_URL` | `postgresql+asyncpg://user:pass@ep-xxx.neon.tech/neondb?sslmode=require` |
| `JWT_SECRET` | strong random secret |
| `CORS_ORIGINS` | `https://landpulse.vercel.app` |
| `API_GATEWAY_PREFIX` | `/api/backend` |
| `VERCEL` | `1` |

### Frontend service

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_BASE_URL` | `/api/backend` |

4. Deploy — Vercel builds both services and wires rewrites automatically.

## Verify

- Frontend: `https://your-app.vercel.app/login`
- Backend health: `https://your-app.vercel.app/api/backend/health`
- API docs: `https://your-app.vercel.app/api/backend/docs`

## Notes

- Backend uses `requirements-minimal.txt` logic via `backend/requirements.txt` (lightweight, no torch)
- Seed data runs on first cold start (requires working `DATABASE_URL`)
- File uploads on Vercel are ephemeral — use S3/MinIO for production persistence
