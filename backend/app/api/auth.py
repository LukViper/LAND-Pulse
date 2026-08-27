from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import (
    Token,
    UserCreate,
    UserLogin,
    UserResponse,
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.database import get_db
from app.models.models import User, UserRole
from app.services.audit import log_audit

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse)
async def register(data: UserCreate, db: Annotated[AsyncSession, Depends(get_db)]):
    existing = await db.execute(select(User).where(User.email == data.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    if data.role in (UserRole.GOVT_OFFICIAL, UserRole.INSTITUTION_ADMIN):
        role = UserRole.PUBLIC
    else:
        role = data.role

    user = User(
        email=data.email,
        full_name=data.full_name,
        hashed_password=hash_password(data.password),
        role=role,
        institution=data.institution,
    )
    db.add(user)
    await db.flush()
    await log_audit(db, "user.register", "user", str(user.id), f"Registered as {role.value}", user.id)
    return user


@router.post("/login", response_model=Token)
async def login(data: UserLogin, db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled")

    await log_audit(db, "user.login", "user", str(user.id), None, user.id)
    token = create_access_token(user.id, user.role)
    return Token(access_token=token)


@router.get("/me", response_model=UserResponse)
async def get_me(user: Annotated[User, Depends(get_current_user)]):
    return user


# Demo accounts endpoint for judges
@router.get("/demo-accounts")
async def demo_accounts():
    return [
        {"email": "researcher@landpulse.gov.in", "password": "demo123", "role": "researcher"},
        {"email": "official@landpulse.gov.in", "password": "demo123", "role": "govt_official"},
        {"email": "admin@landpulse.gov.in", "password": "demo123", "role": "institution_admin"},
        {"email": "public@landpulse.gov.in", "password": "demo123", "role": "public"},
    ]
