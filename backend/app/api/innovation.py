from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import require_roles
from app.database import get_db
from app.models.models import AuditLog, InnovationItem, User, UserRole

router = APIRouter(tags=["Innovation & Audit"])


class InnovationCreate(BaseModel):
    title: str
    description: str | None = None
    item_type: str = "hackathon"
    status: str = "open"
    deadline: str | None = None
    link: str | None = None


@router.get("/innovation")
async def list_innovation_items(db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(InnovationItem).order_by(InnovationItem.created_at.desc()))
    items = result.scalars().all()
    return [
        {
            "id": i.id,
            "title": i.title,
            "description": i.description,
            "item_type": i.item_type,
            "status": i.status,
            "deadline": i.deadline,
            "link": i.link,
        }
        for i in items
    ]


@router.post("/innovation")
async def create_innovation_item(
    data: InnovationCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.GOVT_OFFICIAL))],
):
    item = InnovationItem(**data.model_dump())
    db.add(item)
    await db.flush()
    return {"id": item.id, "title": item.title}


@router.get("/audit-logs")
async def get_audit_logs(
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(require_roles(UserRole.GOVT_OFFICIAL, UserRole.INSTITUTION_ADMIN))],
    limit: int = 50,
):
    result = await db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit))
    logs = result.scalars().all()
    return [
        {
            "id": l.id,
            "action": l.action,
            "resource_type": l.resource_type,
            "resource_id": l.resource_id,
            "details": l.details,
            "created_at": l.created_at,
        }
        for l in logs
    ]


@router.get("/integrations")
async def integration_endpoints():
    return {
        "platform": "LAND-Pulse API v1",
        "endpoints": [
            {
                "name": "DILRMP Records Sync",
                "method": "GET",
                "path": "/api/v1/integrations/dilrmp/status",
                "description": "Fetch digitization status from DILRMP",
                "status": "ready",
            },
            {
                "name": "Bhuvan WMS Layer",
                "method": "GET",
                "path": "/api/v1/integrations/bhuvan/layers",
                "description": "List available Bhuvan geospatial layers",
                "status": "ready",
            },
            {
                "name": "NAKSHA Urban Survey",
                "method": "GET",
                "path": "/api/v1/integrations/naksha/cities",
                "description": "Urban land survey progress from NAKSHA",
                "status": "pilot",
            },
        ],
    }


@router.get("/integrations/dilrmp/status")
async def dilrmp_status(db: Annotated[AsyncSession, Depends(get_db)]):
    from app.services.geo import get_national_kpis

    kpis = await get_national_kpis(db)
    return {
        "source": "DILRMP Integration (Mock)",
        "avg_completion_pct": kpis["avg_dilrmp_completion_pct"],
        "districts_covered": kpis["districts_covered"],
        "states_monitored": kpis["states_monitored"],
    }


@router.get("/integrations/bhuvan/layers")
async def bhuvan_layers():
    return {
        "source": "Bhuvan WMS Integration",
        "layers": [
            {"id": "lulc", "name": "Land Use Land Cover", "type": "WMS", "url": "https://bhuvan.nrsc.gov.in/bhuvan/wms"},
            {"id": "admin", "name": "Administrative Boundaries", "type": "WMS"},
            {"id": "satellite", "name": "Satellite Imagery", "type": "WMS"},
        ],
    }


@router.get("/integrations/naksha/cities")
async def naksha_cities():
    return {
        "source": "NAKSHA Urban Survey (Pilot)",
        "cities_surveyed": 119,
        "cities_planned": 4912,
        "completion_pct": round(119 / 4912 * 100, 1),
    }
