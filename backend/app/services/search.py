import re
from typing import Any

import fitz
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.models import Document, DocumentChunk

_model = None
_embeddings_available = None


def embeddings_available() -> bool:
    global _embeddings_available
    if _embeddings_available is None:
        try:
            import sentence_transformers  # noqa: F401
            _embeddings_available = True
        except ImportError:
            _embeddings_available = False
    return _embeddings_available


def get_embedding_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer(settings.embedding_model)
    return _model


def extract_text_from_pdf(file_path: str) -> str:
    try:
        doc = fitz.open(file_path)
        text_parts = []
        for page in doc:
            text_parts.append(page.get_text())
        doc.close()
        return "\n".join(text_parts)
    except Exception:
        return ""


def chunk_text(text_content: str, chunk_size: int = 500, overlap: int = 50) -> list[str]:
    text_content = re.sub(r"\s+", " ", text_content).strip()
    if not text_content:
        return []
    words = text_content.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk_words = words[i : i + chunk_size]
        chunks.append(" ".join(chunk_words))
        i += chunk_size - overlap
    return chunks


def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []
    if not embeddings_available():
        # Lightweight fallback: simple bag-of-words hash vector for dev without torch
        import hashlib
        result = []
        for text in texts:
            vec = [0.0] * settings.embedding_dim
            for word in text.lower().split():
                h = int(hashlib.md5(word.encode()).hexdigest(), 16)
                vec[h % settings.embedding_dim] += 1.0
            norm = sum(v * v for v in vec) ** 0.5 or 1.0
            result.append([v / norm for v in vec])
        return result
    model = get_embedding_model()
    embeddings = model.encode(texts, show_progress_bar=False)
    return [e.tolist() for e in embeddings]


async def index_document(db: AsyncSession, document: Document, file_path: str) -> int:
    text_content = extract_text_from_pdf(file_path)
    if not text_content.strip():
        text_content = f"{document.title}. {document.description or ''}"

    chunks = chunk_text(text_content)
    if not chunks:
        chunks = [document.title]

    embeddings = embed_texts(chunks)

    # Remove old chunks
    await db.execute(
        text("DELETE FROM document_chunks WHERE document_id = :doc_id"),
        {"doc_id": document.id},
    )

    for idx, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
        db.add(
            DocumentChunk(
                document_id=document.id,
                chunk_index=idx,
                content=chunk,
                embedding=embedding,
            )
        )

    await db.flush()
    return len(chunks)


async def semantic_search(
    db: AsyncSession,
    query: str,
    limit: int = 10,
    category: str | None = None,
) -> list[dict[str, Any]]:
    if not embeddings_available():
        return await _keyword_search(db, query, limit, category)

    query_embedding = embed_texts([query])[0]
    embedding_str = "[" + ",".join(str(x) for x in query_embedding) + "]"

    category_filter = ""
    params: dict[str, Any] = {"embedding": embedding_str, "limit": limit}
    if category:
        category_filter = "AND d.category = :category"
        params["category"] = category

    sql = f"""
        SELECT
            dc.id as chunk_id,
            dc.content,
            dc.chunk_index,
            d.id as document_id,
            d.title,
            d.category,
            d.tags,
            d.description,
            1 - (dc.embedding <=> :embedding::vector) as similarity
        FROM document_chunks dc
        JOIN documents d ON d.id = dc.document_id
        WHERE dc.embedding IS NOT NULL {category_filter}
        ORDER BY dc.embedding <=> :embedding::vector
        LIMIT :limit
    """

    result = await db.execute(text(sql), params)
    rows = result.fetchall()

    seen_docs = set()
    results = []
    for row in rows:
        if row.document_id in seen_docs:
            continue
        seen_docs.add(row.document_id)
        results.append(
            {
                "document_id": row.document_id,
                "title": row.title,
                "category": row.category.value if hasattr(row.category, "value") else row.category,
                "tags": row.tags,
                "description": row.description,
                "snippet": row.content[:300] + "..." if len(row.content) > 300 else row.content,
                "similarity": round(float(row.similarity), 4),
            }
        )

    return results


async def _keyword_search(
    db: AsyncSession,
    query: str,
    limit: int,
    category: str | None,
) -> list[dict[str, Any]]:
    from sqlalchemy import or_, select as sa_select
    from app.models.models import Document, DocumentCategory

    terms = query.lower().split()
    q = sa_select(Document)
    if category:
        try:
            q = q.where(Document.category == DocumentCategory(category))
        except ValueError:
            pass
    filters = []
    for term in terms:
        filters.append(Document.title.ilike(f"%{term}%"))
        filters.append(Document.description.ilike(f"%{term}%"))
        filters.append(Document.tags.ilike(f"%{term}%"))
    if filters:
        q = q.where(or_(*filters))
    q = q.limit(limit)
    docs = (await db.execute(q)).scalars().all()
    return [
        {
            "document_id": d.id,
            "title": d.title,
            "category": d.category.value,
            "tags": d.tags,
            "description": d.description,
            "snippet": (d.description or d.title)[:300],
            "similarity": 0.75,
        }
        for d in docs
    ]


async def get_related_documents(db: AsyncSession, document_id: int, limit: int = 5) -> list[dict]:
    result = await db.execute(
        select(DocumentChunk).where(DocumentChunk.document_id == document_id).limit(1)
    )
    chunk = result.scalar_one_or_none()
    if not chunk or chunk.embedding is None:
        return []

    embedding_str = "[" + ",".join(str(x) for x in chunk.embedding) + "]"
    sql = """
        SELECT DISTINCT d.id, d.title, d.category,
               1 - (dc.embedding <=> :embedding::vector) as similarity
        FROM document_chunks dc
        JOIN documents d ON d.id = dc.document_id
        WHERE d.id != :doc_id AND dc.embedding IS NOT NULL
        ORDER BY similarity DESC
        LIMIT :limit
    """
    rows = (await db.execute(text(sql), {"embedding": embedding_str, "doc_id": document_id, "limit": limit})).fetchall()
    return [
        {
            "document_id": r.id,
            "title": r.title,
            "category": r.category.value if hasattr(r.category, "value") else r.category,
            "similarity": round(float(r.similarity), 4),
        }
        for r in rows
    ]


async def rag_answer(db: AsyncSession, question: str, limit: int = 5) -> dict[str, Any]:
    results = await semantic_search(db, question, limit=limit)
    if not results:
        return {
            "answer": "No relevant documents found in the repository for this query.",
            "sources": [],
        }

    context_parts = []
    sources = []
    for i, r in enumerate(results[:3]):
        context_parts.append(f"[{i+1}] {r['title']}: {r['snippet']}")
        sources.append({"document_id": r["document_id"], "title": r["title"], "similarity": r["similarity"]})

    context = "\n\n".join(context_parts)
    answer = (
        f"Based on {len(results)} relevant resources in the LAND-Pulse repository:\n\n"
        f"{context}\n\n"
        f"These sources address aspects of your query about land governance, policy, or geospatial evidence. "
        f"See cited documents for full details."
    )

    return {"answer": answer, "sources": sources, "total_matches": len(results)}
