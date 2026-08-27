import json
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.models import DistrictMetric, Document, DocumentCategory, User
from app.services.real_data import (
    get_national_baseline,
    get_state_baselines,
    simulate_policy_with_real_data,
)


async def get_national_kpis(db: AsyncSession) -> dict[str, Any]:
    doc_count = (await db.execute(select(func.count(Document.id)))).scalar() or 0
    research_count = (
        await db.execute(select(func.count(Document.id)).where(Document.category == DocumentCategory.RESEARCH))
    ).scalar() or 0
    policy_count = (
        await db.execute(select(func.count(Document.id)).where(Document.category == DocumentCategory.POLICY))
    ).scalar() or 0

    metrics = (await db.execute(select(DistrictMetric))).scalars().all()
    avg_dilrmp = sum(m.dilrmp_completion_pct for m in metrics) / len(metrics) if metrics else 0
    total_disputes = sum(m.dispute_count for m in metrics)
    avg_climate = sum(m.climate_vulnerability_index for m in metrics) / len(metrics) if metrics else 0
    avg_mutation = sum(m.mutation_turnaround_days for m in metrics) / len(metrics) if metrics else 0

    user_count = (await db.execute(select(func.count(User.id)))).scalar() or 0

    return {
        "total_documents": doc_count,
        "research_papers": research_count,
        "policy_documents": policy_count,
        "districts_covered": len(metrics),
        "avg_dilrmp_completion_pct": round(avg_dilrmp, 1),
        "total_land_disputes": total_disputes,
        "avg_climate_vulnerability": round(avg_climate, 2),
        "avg_mutation_turnaround_days": round(avg_mutation, 1),
        "registered_users": user_count,
        "states_monitored": len(set(m.state_name for m in metrics)),
    }


async def get_land_use_trends(db: AsyncSession) -> list[dict]:
    result = await db.execute(
        select(
            DistrictMetric.state_name,
            func.avg(DistrictMetric.land_use_agriculture_pct).label("agriculture"),
            func.avg(DistrictMetric.land_use_urban_pct).label("urban"),
            func.avg(DistrictMetric.land_use_forest_pct).label("forest"),
        ).group_by(DistrictMetric.state_name)
    )
    rows = result.all()
    return [
        {
            "state": r.state_name,
            "agriculture": round(float(r.agriculture), 1),
            "urban": round(float(r.urban), 1),
            "forest": round(float(r.forest), 1),
        }
        for r in rows
    ]


async def get_dispute_stats(db: AsyncSession) -> list[dict]:
    result = await db.execute(
        select(DistrictMetric.state_name, func.sum(DistrictMetric.dispute_count).label("disputes"))
        .group_by(DistrictMetric.state_name)
        .order_by(func.sum(DistrictMetric.dispute_count).desc())
    )
    return [{"state": r.state_name, "disputes": int(r.disputes)} for r in result.all()]


async def get_district_geojson(db: AsyncSession, layer: str = "all") -> dict:
    metrics = (await db.execute(select(DistrictMetric))).scalars().all()
    features = []
    for m in metrics:
        if m.geojson_geometry:
            try:
                geometry = json.loads(m.geojson_geometry)
            except json.JSONDecodeError:
                continue
        else:
            continue

        props = {
            "district_code": m.district_code,
            "district_name": m.district_name,
            "state_name": m.state_name,
            "land_use_agriculture_pct": m.land_use_agriculture_pct,
            "land_use_urban_pct": m.land_use_urban_pct,
            "land_use_forest_pct": m.land_use_forest_pct,
            "dispute_count": m.dispute_count,
            "climate_vulnerability_index": m.climate_vulnerability_index,
            "dilrmp_completion_pct": m.dilrmp_completion_pct,
            "mutation_turnaround_days": m.mutation_turnaround_days,
        }

        if layer == "disputes":
            props["value"] = m.dispute_count
        elif layer == "climate":
            props["value"] = m.climate_vulnerability_index
        elif layer == "dilrmp":
            props["value"] = m.dilrmp_completion_pct
        elif layer == "land_use":
            props["value"] = m.land_use_urban_pct
        else:
            props["value"] = m.dispute_count

        features.append({"type": "Feature", "geometry": geometry, "properties": props})

    return {"type": "FeatureCollection", "features": features}


async def get_district_detail(db: AsyncSession, district_code: str) -> dict | None:
    result = await db.execute(select(DistrictMetric).where(DistrictMetric.district_code == district_code))
    m = result.scalar_one_or_none()
    if not m:
        return None
    return {
        "district_code": m.district_code,
        "district_name": m.district_name,
        "state_name": m.state_name,
        "land_use": {
            "agriculture_pct": m.land_use_agriculture_pct,
            "urban_pct": m.land_use_urban_pct,
            "forest_pct": m.land_use_forest_pct,
        },
        "dispute_count": m.dispute_count,
        "climate_vulnerability_index": m.climate_vulnerability_index,
        "dilrmp_completion_pct": m.dilrmp_completion_pct,
        "mutation_turnaround_days": m.mutation_turnaround_days,
    }


def simulate_policy_impact(
    mutation_days: float,
    digitalization_pct: float,
    state_name: str = "Maharashtra",
) -> dict[str, Any]:
    """Policy simulation calibrated to real state land governance baselines."""
    return simulate_policy_with_real_data(state_name, mutation_days, digitalization_pct)
