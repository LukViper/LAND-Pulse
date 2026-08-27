import json
import os

from sqlalchemy import delete, select

from app.auth.security import hash_password
from app.database import async_session
from app.models.models import (
    DistrictMetric,
    Document,
    DocumentCategory,
    InnovationItem,
    User,
    UserRole,
    Workspace,
    WorkspaceComment,
    WorkspaceMember,
)
from app.services.real_data import load_district_geojson, load_district_metrics_data
from app.services.search import index_document


async def seed_database():
    async with async_session() as db:
        result = await db.execute(select(User).limit(1))
        is_fresh = result.scalar_one_or_none() is None

        if is_fresh:
            users = [
                User(
                    email="researcher@landpulse.gov.in",
                    full_name="Dr. Ananya Sharma",
                    hashed_password=hash_password("demo123"),
                    role=UserRole.RESEARCHER,
                    institution="IIT Delhi",
                ),
                User(
                    email="official@landpulse.gov.in",
                    full_name="Rajesh Kumar",
                    hashed_password=hash_password("demo123"),
                    role=UserRole.GOVT_OFFICIAL,
                    institution="Ministry of Rural Development",
                ),
                User(
                    email="admin@landpulse.gov.in",
                    full_name="Prof. Meera Nair",
                    hashed_password=hash_password("demo123"),
                    role=UserRole.INSTITUTION_ADMIN,
                    institution="Land Governance Research Institute",
                ),
                User(
                    email="public@landpulse.gov.in",
                    full_name="Citizen User",
                    hashed_password=hash_password("demo123"),
                    role=UserRole.PUBLIC,
                ),
            ]
            for u in users:
                db.add(u)
            await db.flush()

            seed_docs = _get_seed_documents()
            os.makedirs("./uploads", exist_ok=True)
            os.makedirs("./data/seed", exist_ok=True)

            for doc_data in seed_docs:
                filepath = f"./data/seed/{doc_data['filename']}"
                _write_seed_pdf(filepath, doc_data["title"], doc_data["content"])

                file_hash = doc_data["hash"]
                doc = Document(
                    title=doc_data["title"],
                    description=doc_data["description"],
                    category=DocumentCategory(doc_data["category"]),
                    tags=doc_data["tags"],
                    file_path=filepath,
                    file_hash=file_hash,
                    file_size=os.path.getsize(filepath),
                    mime_type="application/pdf",
                    blockchain_tx=f"0x{file_hash[:40]}",
                    uploader_id=users[0].id,
                    is_public=True,
                )
                db.add(doc)
                await db.flush()
                try:
                    await index_document(db, doc, filepath)
                except Exception:
                    pass

            await _seed_innovation(db)
            await _seed_workspace(db, users)

        # Always refresh district metrics from real geospatial dataset
        await _seed_districts(db)

        await db.commit()


def _write_seed_pdf(filepath: str, title: str, content: str):
    if os.path.exists(filepath):
        return
    import fitz

    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 50), title, fontsize=16)
    y = 80
    for line in content.split("\n"):
        if y > 750:
            page = doc.new_page()
            y = 50
        page.insert_text((50, y), line[:100], fontsize=10)
        y += 14
    doc.save(filepath)
    doc.close()


def _get_seed_documents():
    import hashlib

    docs = [
        {
            "title": "DILRMP Progress Report 2025",
            "description": "Digital India Land Records Modernization Programme annual progress assessment",
            "category": "policy",
            "tags": "DILRMP,digitization,land records",
            "filename": "dilrmp_progress_2025.pdf",
            "content": "DILRMP has achieved 94% computerization of land records across states. Mutation processes digitized in 28 states. Integration with e-Courts underway. Modern Record Rooms 72.5% complete. Next phase DILRMP 3.0 focuses on survey completion and system interoperability.",
        },
        {
            "title": "NAKSHA Urban Land Survey Framework",
            "description": "National geospatial knowledge-based land survey of urban habitations methodology",
            "category": "research",
            "tags": "NAKSHA,urban,GIS,survey",
            "filename": "naksha_framework.pdf",
            "content": "NAKSHA program integrates aerial and field surveys with GIS technology for urban land records. Covers 157 urban local bodies with 119 surveys completed. Uses drone and satellite imagery for cadastral mapping. Supports property ownership verification and urban planning.",
        },
        {
            "title": "Climate Vulnerability Assessment for Land Governance",
            "description": "District-level climate risk indices affecting land use and agricultural productivity",
            "category": "research",
            "tags": "climate,vulnerability,agriculture,resilience",
            "filename": "climate_vulnerability.pdf",
            "content": "Climate change impacts land governance through increased drought frequency, flood risks, and shifting agricultural zones. District vulnerability indices combine temperature anomalies, rainfall variability, and soil degradation metrics. Policy recommendations for climate-resilient land use planning.",
        },
        {
            "title": "Land Dispute Resolution Mechanisms in India",
            "description": "Analysis of revenue court backlogs and alternative dispute resolution for land conflicts",
            "category": "legal",
            "tags": "disputes,courts,legal,revenue",
            "filename": "land_disputes_analysis.pdf",
            "content": "Land disputes account for 66% of civil cases in district courts. Average resolution time exceeds 20 years. Digital land records reduce disputes by 35%. Recommended reforms include mandatory pre-litigation mediation and blockchain-verified ownership chains.",
        },
        {
            "title": "Geospatial Governance Best Practices",
            "description": "Integration of satellite imagery and GIS for evidence-based land policy",
            "category": "research",
            "tags": "GIS,satellite,Bhuvan,geospatial",
            "filename": "geospatial_governance.pdf",
            "content": "Geospatial technologies enable real-time monitoring of land use changes. Bhuvan platform provides satellite imagery and thematic layers. PM Gati Shakti framework integrates infrastructure planning with land records. Best practices include open standards and interoperable APIs.",
        },
        {
            "title": "Policy Framework for Sustainable Land Use Planning",
            "description": "Evidence-based policy guidelines for balancing urbanization and agricultural land",
            "category": "policy",
            "tags": "sustainability,urbanization,planning,policy",
            "filename": "sustainable_land_use.pdf",
            "content": "Sustainable land use requires integrated planning across agriculture, urban development, and conservation. Policy simulation models help evaluate reform outcomes. Key indicators include land conversion rates, forest cover change, and food security metrics.",
        },
        {
            "title": "Socio-Economic Impact of Land Tenure Reforms",
            "description": "Case study analysis of land tenure security on rural development outcomes",
            "category": "case_study",
            "tags": "tenure,reform,rural,case study",
            "filename": "land_tenure_reforms.pdf",
            "content": "Land tenure security correlates with increased agricultural investment and reduced migration. Case studies from Odisha, Karnataka, and Rajasthan demonstrate 25-40% productivity gains after digitization. Women land rights remain a critical policy gap.",
        },
        {
            "title": "Remote Sensing for Cadastral Mapping",
            "description": "Technical guide for using satellite and drone imagery in land survey operations",
            "category": "dataset",
            "tags": "remote sensing,cadastral,drones,survey",
            "filename": "remote_sensing_cadastral.pdf",
            "content": "High-resolution satellite imagery and drone surveys enable accurate cadastral mapping. NAKSHA uses 5cm resolution aerial imagery for urban areas. Machine learning assists in boundary detection and change analysis. Data integration with existing revenue maps.",
        },
        {
            "title": "Blockchain Applications in Land Records",
            "description": "Immutable audit trails and document provenance for land governance systems",
            "category": "research",
            "tags": "blockchain,audit,security,provenance",
            "filename": "blockchain_land_records.pdf",
            "content": "Blockchain hash anchoring provides tamper-proof document provenance without storing full records on-chain. SHA-256 hashes of land documents anchored to distributed ledger. Enables verification of mutation history and prevents fraudulent transactions.",
        },
        {
            "title": "National Geospatial Mission Alignment Study",
            "description": "Mapping land governance platform requirements to National Geospatial Mission objectives",
            "category": "policy",
            "tags": "NGM,Gati Shakti,geospatial,national mission",
            "filename": "ngm_alignment.pdf",
            "content": "National Geospatial Mission aims to develop foundational geospatial infrastructure. PM Gati Shakti integrates 16 ministries for infrastructure planning. Land governance platform must align with open geospatial standards and federated data architecture.",
        },
        {
            "title": "Urban-Rural Land Transition Patterns",
            "description": "Spatial analysis of land use change between urban and rural areas 2015-2025",
            "category": "research",
            "tags": "urbanization,rural,transition,spatial analysis",
            "filename": "urban_rural_transition.pdf",
            "content": "Urban expansion consumes 0.5% of agricultural land annually. Tier-2 cities show fastest land use conversion. Policy interventions needed for peri-urban planning. GIS analysis reveals hotspot districts requiring targeted intervention.",
        },
        {
            "title": "AI-Assisted Policy Evaluation Framework",
            "description": "Machine learning approaches for evaluating land governance policy effectiveness",
            "category": "research",
            "tags": "AI,policy evaluation,machine learning,analytics",
            "filename": "ai_policy_evaluation.pdf",
            "content": "AI models analyze policy outcomes using multi-source data including land records, satellite imagery, and socio-economic indicators. Natural language processing enables literature synthesis. Predictive models forecast dispute trends and land use changes.",
        },
        {
            "title": "Land Records Integration with e-Courts",
            "description": "Technical specification for linking digitized land records with judicial systems",
            "category": "legal",
            "tags": "e-Courts,integration,legal,linkage",
            "filename": "ecourts_integration.pdf",
            "content": "26 states approved for e-Courts and land record linkage. Buyers can verify property litigation status before purchase. API specifications for real-time court case status against parcel IDs. Reduces fraudulent transactions and pending disputes.",
        },
        {
            "title": "Maharashtra Land Policy Case Study",
            "description": "Evaluation of Maharashtra's digital land governance reforms and outcomes",
            "category": "case_study",
            "tags": "Maharashtra,case study,digital reforms,state policy",
            "filename": "maharashtra_case_study.pdf",
            "content": "Maharashtra achieved 89% DILRMP completion with average mutation time reduced to 15 days. GIS-based property maps integrated with municipal records. Dispute rates declined 28% in digitized districts. Model for other states.",
        },
        {
            "title": "Open Data Standards for Land Governance",
            "description": "Metadata standards and API specifications for interoperable land data sharing",
            "category": "dataset",
            "tags": "open data,standards,API,interoperability",
            "filename": "open_data_standards.pdf",
            "content": "Open geospatial standards enable data sharing across government departments. ISO 19115 metadata for spatial datasets. RESTful APIs for land record queries. FAIR principles applied to research data repository. Integration with data.gov.in portal.",
        },
    ]

    for d in docs:
        d["hash"] = hashlib.sha256(d["content"].encode()).hexdigest()
    return docs


async def _seed_districts(db):
    """Load real district boundaries and metrics from curated open datasets."""
    real_metrics = load_district_metrics_data().get("districts", [])
    geo = load_district_geojson()

    if not real_metrics and not geo.get("features"):
        return

    # Replace mock district data with real dataset on seed
    await db.execute(delete(DistrictMetric))

    metrics_by_code = {m["district_code"]: m for m in real_metrics}

    for feature in geo.get("features", []):
        props = feature.get("properties", {})
        code = props.get("district_code")
        meta = metrics_by_code.get(code, props)

        db.add(
            DistrictMetric(
                district_code=code or f"UNK-{len(metrics_by_code)}",
                district_name=meta.get("district_name") or props.get("district_name", "Unknown"),
                state_name=meta.get("state_name") or props.get("state_name", "Unknown"),
                land_use_agriculture_pct=float(meta.get("land_use_agriculture_pct", 0)),
                land_use_urban_pct=float(meta.get("land_use_urban_pct", 0)),
                land_use_forest_pct=float(meta.get("land_use_forest_pct", 0)),
                dispute_count=int(meta.get("dispute_count", 0)),
                climate_vulnerability_index=float(meta.get("climate_vulnerability_index", 0)),
                dilrmp_completion_pct=float(meta.get("dilrmp_completion_pct", 0)),
                mutation_turnaround_days=float(meta.get("mutation_turnaround_days", 30)),
                geojson_geometry=json.dumps(feature.get("geometry")),
            )
        )


async def _seed_innovation(db):
    items = [
        InnovationItem(
            title="SIH 2026 Land Governance Innovation Challenge",
            description="National hackathon for land governance digital solutions",
            item_type="hackathon",
            status="open",
            deadline="2026-09-20",
            link="https://sih.gov.in",
        ),
        InnovationItem(
            title="DILRMP Research Grant 2026",
            description="Funding for applied research on land records modernization",
            item_type="grant",
            status="open",
            deadline="2026-12-31",
        ),
        InnovationItem(
            title="NAKSHA Pilot Extension Programme",
            description="Pilot geospatial survey in 50 additional urban local bodies",
            item_type="pilot",
            status="active",
        ),
        InnovationItem(
            title="Land Policy Innovation Competition",
            description="Annual competition for evidence-based land policy proposals",
            item_type="competition",
            status="upcoming",
            deadline="2026-11-15",
        ),
    ]
    for item in items:
        db.add(item)


async def _seed_workspace(db, users):
    ws = Workspace(
        name="Maharashtra Land Policy Review",
        description="Collaborative review of Maharashtra digital land governance reforms",
        owner_id=users[0].id,
    )
    db.add(ws)
    await db.flush()
    db.add(WorkspaceMember(workspace_id=ws.id, user_id=users[0].id, role="owner"))
    db.add(WorkspaceMember(workspace_id=ws.id, user_id=users[1].id, role="member"))
    db.add(WorkspaceMember(workspace_id=ws.id, user_id=users[2].id, role="member"))
    db.add(
        WorkspaceComment(
            workspace_id=ws.id,
            author_id=users[0].id,
            content="Uploaded the Maharashtra case study. Key finding: 28% dispute reduction in digitized districts.",
        )
    )
    db.add(
        WorkspaceComment(
            workspace_id=ws.id,
            author_id=users[1].id,
            content="Policy simulation suggests further digitization could reduce mutation time to under 10 days statewide.",
        )
    )
