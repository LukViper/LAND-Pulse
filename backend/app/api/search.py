from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.search import rag_answer, semantic_search

router = APIRouter(prefix="/search", tags=["AI Search"])


class SearchRequest(BaseModel):
    query: str
    limit: int = 10
    category: str | None = None


class RAGRequest(BaseModel):
    question: str
    limit: int = 5


@router.post("")
async def search_documents(data: SearchRequest, db: Annotated[AsyncSession, Depends(get_db)]):
    results = await semantic_search(db, data.query, data.limit, data.category)
    return {"query": data.query, "results": results, "count": len(results)}


@router.post("/ask")
async def ask_landpulse(data: RAGRequest, db: Annotated[AsyncSession, Depends(get_db)]):
    return await rag_answer(db, data.question, data.limit)
