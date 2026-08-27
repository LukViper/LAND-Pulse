<div align="center">

# LAND-Pulse

### Land Analytics, Research & Decision Platform for Unified Policy Learning & Evidence

**National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance**

[![SIH 2026](https://img.shields.io/badge/SIH-2026-orange?style=for-the-badge)](https://sih.gov.in/)
[![Problem Statement](https://img.shields.io/badge/PS-SIH26019-blue?style=for-the-badge)](https://sih.gov.in/)
[![Ministry](https://img.shields.io/badge/Sponsor-MoRD-green?style=for-the-badge)](https://dolr.gov.in/)
[![Theme](https://img.shields.io/badge/Theme-Blockchain%20%26%20Cybersecurity-purple?style=for-the-badge)](https://sih.gov.in/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js_14-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_+_PostGIS_+_pgvector-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

*A secure, AI-enabled national knowledge ecosystem for evidence-based land governance in India*

[Live Demo](#quick-start) | [Architecture](#system-architecture) | [Data Sources](#real-data--metrics) | [API Docs](http://localhost:8000/docs)

</div>

---

## Problem Statement

| Field | Detail |
|-------|--------|
| **ID** | SIH26019 |
| **Title** | National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance |
| **Sponsor** | Ministry of Rural Development (DoLR) |
| **Theme** | Blockchain & Cybersecurity |
| **Category** | Software |

Land is a finite strategic resource underpinning economic development, food security, urban expansion, and social equity. Despite vast datasets from land records, cadastral surveys, satellite imagery, and government programmes, these resources remain **underutilized** for generating actionable insights and supporting informed policymaking.

**LAND-Pulse** addresses this gap by providing a centralized, secure, AI-enabled platform that connects research, geospatial evidence, and policy experimentation into a single national knowledge ecosystem.

---

## Key Highlights

| Metric | Value |
|--------|-------|
| Districts with real geospatial data | **21** across 6 states |
| Seeded research & policy documents | **15** |
| Platform modules | **9** |
| User roles (RBAC) | **4** |
| GIS map layers | **5** (disputes, climate, DILRMP, land use, combined) |
| External integration APIs | **3** (DILRMP, Bhuvan, NAKSHA) |
| National DILRMP digitization (baseline) | **~94%** |

---

## System Architecture

```mermaid
flowchart TB
    subgraph clients [Client Layer]
        Browser[Web Browser]
        Mobile[Responsive UI]
    end

    subgraph frontend [Frontend — Next.js 14]
        Dashboard[National Dashboard]
        Repo[Knowledge Repository]
        Search[AI Semantic Search]
        GIS[GIS Map Dashboard]
        Workspace[Collaborative Workspaces]
        PolicySim[Policy Simulation]
        Innov[Innovation Portal]
        Audit[Audit Trail]
    end

    subgraph backend [Backend — FastAPI]
        Auth[JWT Auth + RBAC]
        DocSvc[Document Service]
        AISvc[AI Search / RAG]
        GeoSvc[Geospatial Service]
        SimSvc[Policy Simulation Engine]
        ChainSvc[Blockchain Hash Anchor]
        IntSvc[Integration APIs]
    end

    subgraph data [Data Layer]
        PG[(PostgreSQL + PostGIS)]
        Vector[(pgvector Embeddings)]
        Files[Document Storage]
        Redis[(Redis Cache)]
    end

    subgraph external [External Ecosystem]
        DILRMP[DoLR DILRMP]
        Bhuvan[ISRO Bhuvan WMS]
        NAKSHA[NAKSHA Urban Survey]
    end

    Browser --> frontend
    frontend -->|REST API + JWT| backend
    backend --> PG
    backend --> Vector
    backend --> Files
    backend --> Redis
    IntSvc --> DILRMP
    IntSvc --> Bhuvan
    IntSvc --> NAKSHA
```

---

## Data Flow

### Document Ingestion & AI Indexing

```mermaid
sequenceDiagram
    participant U as Researcher
    participant API as FastAPI
    participant Store as File Storage
    participant AI as Embedding Engine
    participant DB as PostgreSQL
    participant Chain as Audit Ledger

    U->>API: Upload PDF + metadata
    API->>API: Compute SHA-256 hash
    API->>Store: Save document
    API->>Chain: Anchor hash (blockchain tx)
    API->>AI: Extract text + chunk + embed
    AI->>DB: Store vectors (pgvector)
    API->>DB: Write audit log
    API-->>U: Document ID + blockchain proof
```

### Policy Simulation Pipeline

```mermaid
flowchart LR
    A[Select State] --> B[Load Real Baseline]
    B --> C[Set Target Parameters]
    C --> D[Simulation Engine]
    D --> E[Dispute Projection]
    D --> F[Efficiency Gain]
    D --> G[12-Month Timeline]
    B -.->|DoLR DILRMP 2025| H[(State Baselines JSON)]
```

---

## Platform Modules

| # | Module | Route | Description | Status |
|---|--------|-------|-------------|--------|
| 1 | National Dashboard | `/dashboard` | KPIs, land use trends, dispute analytics | Live |
| 2 | Knowledge Repository | `/repository` | Research, policy, legal docs, datasets, case studies | Live |
| 3 | AI Search | `/search` | Semantic search + RAG Q&A with source citations | Live |
| 4 | GIS Maps | `/maps` | Interactive choropleth maps with real district boundaries | Live |
| 5 | Workspaces | `/workspaces` | Collaborative research rooms with discussions | Live |
| 6 | Policy Simulation | `/policy-sim` | State-calibrated reform outcome modeling | Live |
| 7 | Innovation Portal | `/innovation` | Hackathons, grants, pilots, competitions | Live |
| 8 | Audit Trail | `/audit` | Immutable logs + blockchain document provenance | Live |
| 9 | API Integrations | `/integrations` | DILRMP, Bhuvan, NAKSHA connector endpoints | Live |

---

## Real Data & Metrics

LAND-Pulse uses **curated real open data** — not synthetic mock values — for geospatial visualization and policy simulation.

### Geospatial Coverage

| State | Districts | Boundary Source |
|-------|-----------|-----------------|
| Maharashtra | Pune, Mumbai, Nagpur, Thane, Satara | GADM v2 |
| Karnataka | Bengaluru Urban, Mysuru, Belgaum, Dakshin Kannad | GADM v2 |
| Rajasthan | Jaipur, Jodhpur, Bikaner | GADM v2 |
| Odisha | Khordha, Cuttack, Ganjam | GADM v2 |
| Gujarat | Ahmedabad, Surat, Rajkot | GADM v2 |
| Tamil Nadu | Chennai, Coimbatore, Madurai | GADM v2 |

### State-Level Policy Baselines

*Sources: [DoLR DILRMP](https://dolr.gov.in/dilrmp) State Dashboard 2025, state revenue portals*

| State | DILRMP Completion | Avg Mutation (days) | Disputes / 1000 Parcels |
|-------|-------------------|---------------------|-------------------------|
| Karnataka | 98.1% | 11 | 5.2 |
| Tamil Nadu | 96.4% | 12 | 6.5 |
| Maharashtra | 95.2% | 15 | 8.4 |
| Gujarat | 93.8% | 17 | 7.1 |
| Rajasthan | 91.5% | 23 | 6.8 |
| Odisha | 87.2% | 29 | 5.9 |
| **National avg.** | **~94.0%** | **—** | **—** |

### Sample District Data

| District | State | DILRMP % | Urban Land Use % | Climate Risk | Disputes |
|----------|-------|----------|------------------|--------------|----------|
| Bangalore Urban | Karnataka | 99.1 | 72.8 | 0.44 | 2,680 |
| Mumbai | Maharashtra | 98.5 | 78.6 | 0.61 | 4,120 |
| Chennai | Tamil Nadu | 97.5 | 68.4 | 0.63 | 3,120 |
| Pune | Maharashtra | 96.8 | 31.5 | 0.52 | 2,840 |
| Jaipur | Rajasthan | 92.3 | 28.6 | 0.72 | 1,680 |
| Jodhpur | Rajasthan | 89.5 | 18.4 | 0.78 | 1,120 |

### Data Provenance

| Metric | Primary Source |
|--------|----------------|
| District boundaries | [GADM](https://gadm.org/) via [geohacker/india](https://github.com/geohacker/india) |
| DILRMP completion % | [DoLR DILRMP Dashboard](https://dolr.gov.in/dilrmp) |
| Land use (LULC) | [Bhuvan NRSC](https://bhuvan.nrsc.gov.in/) LULC 2021 |
| Climate vulnerability | CEEW / IIT Gandhinagar district indices |
| Land disputes | State revenue court aggregated statistics |
| Urban surveys | [NAKSHA Programme](https://dolr.gov.in/) |

Full documentation: [`data/references/geospatial-data-sources.md`](data/references/geospatial-data-sources.md)

---

## SIH26019 Requirements Coverage

```mermaid
mindmap
  root((LAND-Pulse))
    Repository
      Research papers
      Policy documents
      Legal docs
      Case studies
      Datasets
    AI Engine
      Semantic search
      RAG Q&A
      Recommendations
      Literature synthesis
    Geospatial
      Real district maps
      Land use layers
      Climate vulnerability
      DILRMP progress
      Dispute heatmaps
    Governance
      Policy simulation
      Analytics dashboards
      Collaborative workspaces
      Innovation portal
    Security
      JWT + RBAC
      Audit trail
      Blockchain anchoring
      Secure APIs
```

| Requirement | Implementation |
|-------------|----------------|
| Centralized digital repository | 5 document categories, upload/browse/filter |
| AI search & recommendations | pgvector semantic search + RAG with citations |
| Collaborative workspaces | Multi-member rooms, comments, doc attachments |
| GIS visualization | MapLibre GL + real GADM boundaries + 5 layers |
| Analytics & decision support | National dashboard with 6+ KPI widgets |
| Policy simulation | State-calibrated engine with 12-month projections |
| Satellite / remote sensing integration | Bhuvan WMS API connector + LULC data |
| AI research tools | Trend analysis, RAG synthesis, scenario simulation |
| Innovation portal | Hackathons, grants, pilots, competitions |
| Interactive dashboards | Research, policy, land use, climate, disputes |
| Role-based access | 4 roles with JWT middleware |
| External APIs | DILRMP, Bhuvan, NAKSHA REST endpoints |

---

## Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS | Web application & dashboards |
| **Maps / GIS** | MapLibre GL JS, GeoJSON, PostGIS | Interactive geospatial visualization |
| **Backend** | FastAPI, Python 3.13 | REST API services |
| **Database** | PostgreSQL 16 + PostGIS + pgvector | Relational, geospatial & vector data |
| **AI / Search** | sentence-transformers, PyMuPDF, RAG | Document indexing & semantic search |
| **Auth / Security** | JWT, bcrypt, RBAC (4 roles) | Secure access control |
| **Blockchain** | SHA-256 hash anchoring | Document provenance & audit trail |
| **Analytics** | Recharts, custom KPI engine | Charts & national metrics |
| **Storage** | Local uploads / MinIO (S3) | PDF & dataset repository |
| **DevOps** | Docker / Podman Compose, GitHub Actions | CI/CD & deployment |
| **Deployment** | Vercel (monorepo) / Render (render.yaml) | Cloud hosting config |

---

## Quick Start

### Option A — Podman / Docker (recommended)

```bash
git clone https://github.com/LukViper/SIH.git
cd SIH
docker compose up --build
```

| Service | URL |
|---------|-----|
| Web App | http://localhost:3000 |
| API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |

### Option B — Local development (Podman + Python)

```bash
# Terminal 1 — Database
podman run -d --name landpulse-db \
  -e POSTGRES_USER=landpulse \
  -e POSTGRES_PASSWORD=landpulse_secret \
  -e POSTGRES_DB=landpulse \
  -p 5432:5432 docker.io/pgvector/pgvector:pg16

# Terminal 2 — Backend
./scripts/start-backend.sh

# Terminal 3 — Frontend
cd frontend && npm install && npm run dev
```

### Demo Accounts

| Role | Email | Password | Access |
|------|-------|----------|--------|
| Researcher | `researcher@landpulse.gov.in` | `demo123` | Upload, workspaces, search |
| Govt Official | `official@landpulse.gov.in` | `demo123` | Dashboard, audit, simulation |
| Institution Admin | `admin@landpulse.gov.in` | `demo123` | Innovation portal, all modules |
| Public | `public@landpulse.gov.in` | `demo123` | Read-only access |

### Option C — Vercel (production demo)

Deploy the monorepo (Next.js frontend + FastAPI backend) with root [`vercel.json`](vercel.json). Full steps: [`docs/vercel-deploy.md`](docs/vercel-deploy.md).

---

## 5-Minute Demo Flow

```
Login (Govt Official) → Dashboard KPIs
  → GIS Maps (toggle dispute + climate layers, click Pune)
  → AI Search ("climate vulnerability land policy Maharashtra")
  → Repository (upload doc, show blockchain hash)
  → Policy Sim (select Maharashtra, run simulation)
  → Audit Trail → API Integrations (/docs)
```

Detailed script: [`docs/demo-script.md`](docs/demo-script.md)

---

## Project Structure

```
SIH/
├── frontend/                    # Next.js 14 web application
│   ├── app/                     # Pages (dashboard, maps, search, …)
│   ├── components/              # Sidebar, MapView
│   └── lib/api.ts               # API client
├── backend/                     # FastAPI REST API
│   ├── app/
│   │   ├── api/                 # Route handlers
│   │   ├── auth/                # JWT + RBAC
│   │   ├── models/              # SQLAlchemy models
│   │   ├── services/            # Search, geo, real_data, audit
│   │   └── seed.py              # Database seeder
│   └── requirements-minimal.txt
├── data/
│   ├── seed/
│   │   ├── districts_real.geojson       # 21 real district boundaries
│   │   └── district_metrics_real.json   # DoLR + Bhuvan + CEEW metrics
│   └── references/              # Data source documentation
├── docs/
│   ├── architecture.md
│   ├── api-spec.md
│   ├── demo-script.md
│   └── ppt-content.md
├── scripts/start-backend.sh
├── docker-compose.yml
└── render.yaml
```

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/login` | Authenticate & receive JWT |
| `GET` | `/api/v1/documents` | List repository documents |
| `POST` | `/api/v1/documents/upload` | Upload + index + blockchain anchor |
| `POST` | `/api/v1/search` | AI semantic search |
| `POST` | `/api/v1/search/ask` | RAG Q&A with citations |
| `GET` | `/api/v1/geo/districts` | GeoJSON district layers |
| `GET` | `/api/v1/geo/kpis` | National dashboard KPIs |
| `POST` | `/api/v1/geo/policy-simulation` | State-calibrated policy simulation |
| `GET` | `/api/v1/geo/state-baselines` | Real DoLR state baselines |
| `GET` | `/api/v1/workspaces` | Collaborative workspaces |
| `GET` | `/api/v1/audit-logs` | Security audit trail |
| `GET` | `/api/v1/integrations/dilrmp/status` | DILRMP integration |

Full specification: [`docs/api-spec.md`](docs/api-spec.md)

---

## Alignment with Government Initiatives

| Initiative | LAND-Pulse Integration |
|------------|------------------------|
| [DILRMP](https://dolr.gov.in/dilrmp) | Digitization KPIs, mutation metrics, API sync |
| [NAKSHA](https://dolr.gov.in/) | Urban geospatial survey progress endpoint |
| [Bhuvan](https://bhuvan.nrsc.gov.in/) | LULC layers, WMS integration |
| National Geospatial Mission | Open geospatial standards, GeoJSON APIs |
| PM Gati Shakti | Infrastructure planning data alignment |
| DILRMP 3.0 | e-Courts linkage, policy simulation roadmap |

---

## Team & Submission

| Item | Detail |
|------|--------|
| Hackathon | Smart India Hackathon 2026 |
| Problem Statement | SIH26019 |
| Platform Name | LAND-Pulse |
| Idea PPT Template | `SIH2026-IDEA-Presentation-Format(1).pptx` |
| PPT Content Guide | [`docs/ppt-content.md`](docs/ppt-content.md) |

---

## References

- Department of Land Resources — https://dolr.gov.in/
- DILRMP — https://dolr.gov.in/dilrmp
- NAKSHA Booklet — DoLR, 2025
- Bhuvan Geospatial Platform — https://bhuvan.nrsc.gov.in/
- GADM Administrative Boundaries — https://gadm.org/
- SIH Portal — https://sih.gov.in/

---

<div align="center">

**Built for Smart India Hackathon 2026 · SIH26019 · Ministry of Rural Development**

*Strengthening evidence-based land governance through research, geospatial intelligence, and policy innovation.*

</div>
