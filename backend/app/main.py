import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import text

from app.api import auth, documents, geo, innovation, search, workspaces
from app.config import settings
from app.database import Base, engine

limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(settings.upload_dir, exist_ok=True)
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.run_sync(Base.metadata.create_all)
    from app.seed import seed_database

    await seed_database()
    yield


app = FastAPI(
    title="LAND-Pulse API",
    description="National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

origins = [o.strip() for o in settings.cors_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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
