from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.auth.security import get_current_user, require_roles
from app.database import get_db
from app.models.models import (
    User,
    UserRole,
    Workspace,
    WorkspaceComment,
    WorkspaceDocument,
    WorkspaceMember,
)
from app.services.audit import log_audit

router = APIRouter(prefix="/workspaces", tags=["Collaborative Workspaces"])


class WorkspaceCreate(BaseModel):
    name: str
    description: str | None = None


class WorkspaceResponse(BaseModel):
    id: int
    name: str
    description: str | None
    owner_id: int
    created_at: datetime
    member_count: int = 0

    model_config = {"from_attributes": True}


class CommentCreate(BaseModel):
    content: str


class CommentResponse(BaseModel):
    id: int
    content: str
    author_id: int
    author_name: str
    created_at: datetime


@router.get("")
async def list_workspaces(
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    result = await db.execute(
        select(Workspace)
        .join(WorkspaceMember)
        .where(WorkspaceMember.user_id == user.id)
        .options(selectinload(Workspace.members))
    )
    workspaces = result.scalars().unique().all()
    return [
        {
            "id": w.id,
            "name": w.name,
            "description": w.description,
            "owner_id": w.owner_id,
            "created_at": w.created_at,
            "member_count": len(w.members),
        }
        for w in workspaces
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_workspace(
    data: WorkspaceCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(require_roles(UserRole.RESEARCHER, UserRole.GOVT_OFFICIAL, UserRole.INSTITUTION_ADMIN))],
):
    ws = Workspace(name=data.name, description=data.description, owner_id=user.id)
    db.add(ws)
    await db.flush()
    db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, role="owner"))
    await log_audit(db, "workspace.create", "workspace", str(ws.id), data.name, user.id)
    return {"id": ws.id, "name": ws.name, "description": ws.description}


@router.get("/{workspace_id}")
async def get_workspace(
    workspace_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    result = await db.execute(
        select(Workspace)
        .where(Workspace.id == workspace_id)
        .options(
            selectinload(Workspace.members).selectinload(WorkspaceMember.user),
            selectinload(Workspace.comments).selectinload(WorkspaceComment.author),
            selectinload(Workspace.documents),
        )
    )
    ws = result.scalar_one_or_none()
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")

    member_ids = [m.user_id for m in ws.members]
    if user.id not in member_ids and user.role != UserRole.INSTITUTION_ADMIN:
        raise HTTPException(status_code=403, detail="Not a member")

    return {
        "id": ws.id,
        "name": ws.name,
        "description": ws.description,
        "owner_id": ws.owner_id,
        "members": [{"id": m.user.id, "name": m.user.full_name, "role": m.role} for m in ws.members],
        "comments": [
            {"id": c.id, "content": c.content, "author": c.author.full_name, "created_at": c.created_at}
            for c in ws.comments
        ],
        "document_ids": [d.document_id for d in ws.documents],
    }


@router.post("/{workspace_id}/comments")
async def add_comment(
    workspace_id: int,
    data: CommentCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    comment = WorkspaceComment(workspace_id=workspace_id, author_id=user.id, content=data.content)
    db.add(comment)
    await db.flush()
    return {"id": comment.id, "content": comment.content, "author": user.full_name}


@router.post("/{workspace_id}/documents/{document_id}")
async def attach_document(
    workspace_id: int,
    document_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    link = WorkspaceDocument(workspace_id=workspace_id, document_id=document_id)
    db.add(link)
    await log_audit(db, "workspace.attach_doc", "workspace", str(workspace_id), f"doc:{document_id}", user.id)
    return {"status": "attached"}
