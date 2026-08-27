from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.geo import (
    get_dispute_stats,
    get_district_detail,
    get_district_geojson,
    get_land_use_trends,
    get_national_kpis,
    simulate_policy_impact,
)
from app.services.real_data import get_national_baseline, get_state_baselines

router = APIRouter(prefix="/geo", tags=["Geospatial"])


class PolicySimRequest(BaseModel):
    mutation_turnaround_days: float = 30
    digitalization_pct: float = 75
    state_name: str = "Maharashtra"


@router.get("/kpis")
async def national_kpis(db: Annotated[AsyncSession, Depends(get_db)]):
    return await get_national_kpis(db)


@router.get("/land-use-trends")
async def land_use_trends(db: Annotated[AsyncSession, Depends(get_db)]):
    return await get_land_use_trends(db)


@router.get("/dispute-stats")
async def dispute_stats(db: Annotated[AsyncSession, Depends(get_db)]):
    return await get_dispute_stats(db)


@router.get("/districts")
async def districts_geojson(layer: str = "all", db: Annotated[AsyncSession, Depends(get_db)] = None):
    return await get_district_geojson(db, layer)


@router.get("/districts/{district_code}")
async def district_detail(district_code: str, db: Annotated[AsyncSession, Depends(get_db)]):
    detail = await get_district_detail(db, district_code)
    if not detail:
        raise HTTPException(status_code=404, detail="District not found")
    return detail


@router.post("/policy-simulation")
async def policy_simulation(data: PolicySimRequest):
    return simulate_policy_impact(
        data.mutation_turnaround_days,
        data.digitalization_pct,
        data.state_name,
    )


@router.get("/state-baselines")
async def state_baselines():
    return {
        "states": get_state_baselines(),
        "national": get_national_baseline(),
    }
