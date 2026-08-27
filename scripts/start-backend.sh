#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

# Start PostgreSQL if not running
if ! podman ps --format '{{.Names}}' | grep -q '^landpulse-db$'; then
  echo "Starting PostgreSQL..."
  podman run -d --name landpulse-db \
    -e POSTGRES_USER=landpulse \
    -e POSTGRES_PASSWORD=landpulse_secret \
    -e POSTGRES_DB=landpulse \
    -p 5432:5432 \
    docker.io/pgvector/pgvector:pg16
  sleep 3
fi

# Install backend deps if needed
if [ ! -d "$ROOT/backend/.venv" ]; then
  echo "Installing backend dependencies..."
  python3.13 -m venv "$ROOT/backend/.venv"
  "$ROOT/backend/.venv/bin/pip" install -r "$ROOT/backend/requirements-minimal.txt" email-validator
fi

# Start backend
echo "Starting backend on http://localhost:8000"
cd "$ROOT/backend"
DATABASE_URL=postgresql+asyncpg://landpulse:landpulse_secret@localhost:5432/landpulse \
  .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
