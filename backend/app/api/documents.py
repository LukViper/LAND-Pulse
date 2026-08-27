import os
import uuid
from datetime import datetime
from typing import Annotated

import aiofiles
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import get_current_user, get_optional_user, require_roles
from app.config import settings
from app.database import get_db
from app.models.models import Document, DocumentCategory, User, UserRole
from app.services.audit import anchor_document_hash, compute_file_hash, log_audit
from app.services.search import get_related_documents, index_document

router = APIRouter(prefix="/documents", tags=["Repository"])


class DocumentResponse(BaseModel):
    id: int
    title: str
    description: str | None
    category: str
    tags: str | None
    file_hash: str
    file_size: int
    mime_type: str
    blockchain_tx: str | None
    uploader_id: int
    is_public: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
    total: int


@router.get("", response_model=DocumentListResponse)
async def list_documents(
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User | None, Depends(get_optional_user)] = None,
    category: str | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 50,
):
    query = select(Document)
    if category:
        try:
            cat = DocumentCategory(category)
            query = query.where(Document.category == cat)
        except ValueError:
            pass

    if search:
        query = query.where(Document.title.ilike(f"%{search}%") | Document.description.ilike(f"%{search}%"))

    if not user or user.role == UserRole.PUBLIC:
        query = query.where(Document.is_public == True)

    query = query.order_by(Document.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    docs = result.scalars().all()
    return DocumentListResponse(documents=docs, total=len(docs))


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(document_id: int, db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Document).where(Document.id == document_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.get("/{document_id}/related")
async def related_documents(document_id: int, db: Annotated[AsyncSession, Depends(get_db)]):
    return await get_related_documents(db, document_id)


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(require_roles(UserRole.RESEARCHER, UserRole.GOVT_OFFICIAL, UserRole.INSTITUTION_ADMIN))],
    file: UploadFile = File(...),
    title: str = Form(...),
    description: str = Form(""),
    category: str = Form("research"),
    tags: str = Form(""),
):
    try:
        cat = DocumentCategory(category)
    except ValueError:
        cat = DocumentCategory.RESEARCH

    content = await file.read()
    file_hash = compute_file_hash(content)

    os.makedirs(settings.upload_dir, exist_ok=True)
    ext = os.path.splitext(file.filename or "doc.pdf")[1] or ".pdf"
    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(settings.upload_dir, filename)

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    doc = Document(
        title=title,
        description=description,
        category=cat,
        tags=tags,
        file_path=file_path,
        file_hash=file_hash,
        file_size=len(content),
        mime_type=file.content_type or "application/pdf",
        uploader_id=user.id,
        is_public=True,
    )
    db.add(doc)
    await db.flush()

    tx_hash = await anchor_document_hash(file_hash, doc.id)
    doc.blockchain_tx = tx_hash

    await index_document(db, doc, file_path)
    await log_audit(
        db,
        "document.upload",
        "document",
        str(doc.id),
        f"Uploaded: {title}, hash: {file_hash[:16]}..., tx: {tx_hash[:20]}...",
        user.id,
    )

    return doc


@router.get("/{document_id}/download")
async def download_document(document_id: int, db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Document).where(Document.id == document_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(doc.file_path, filename=f"{doc.title}{os.path.splitext(doc.file_path)[1]}")
