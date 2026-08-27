import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import text
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

from app.api import auth, documents, geo, innovation, search, workspaces
from app.config import settings
from app.database import Base, engine

limiter = Limiter(key_func=get_remote_address)

API_GATEWAY_PREFIX = os.getenv("API_GATEWAY_PREFIX", "/api/backend")


class StripPrefixMiddleware(BaseHTTPMiddleware):
    """Strip Vercel gateway prefix so routes match /api/v1/..."""

    async def dispatch(self, request: Request, call_next):
        path = request.scope.get("path", "")
        prefix = API_GATEWAY_PREFIX.rstrip("/")
        if prefix and path.startswith(prefix):
            request.scope["path"] = path[len(prefix) :] or "/"
        return await call_next(request)


@asynccontextmanager
async def lifespan(app: FastAPI):
    upload_dir = "/tmp/landpulse-uploads" if os.getenv("VERCEL") else settings.upload_dir
    os.makedirs(upload_dir, exist_ok=True)
    app.state.upload_dir = upload_dir
    try:
        async with engine.begin() as conn:
            await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
            await conn.run_sync(Base.metadata.create_all)
        from app.seed import seed_database

        await seed_database()
    except Exception as exc:
        # Allow health/docs on Vercel even if DB seed fails during cold start
        print(f"Startup warning: {exc}")
    yield


app = FastAPI(
    title="LAND-Pulse API",
    description="National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(StripPrefixMiddleware)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
vercel_url = os.getenv("VERCEL_URL")
if vercel_url:
    origins.append(f"https://{vercel_url}")
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(documents.router, prefix="/api/v1")
app.include_router(search.router, prefix="/api/v1")
app.include_router(geo.router, prefix="/api/v1")
app.include_router(workspaces.router, prefix="/api/v1")
app.include_router(innovation.router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "platform": "LAND-Pulse",
        "problem_statement": "SIH26019",
        "description": "National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
