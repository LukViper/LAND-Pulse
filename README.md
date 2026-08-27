# LAND-Pulse

**National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance**

SIH26019 | Ministry of Rural Development | Smart India Hackathon 2026

## Overview

LAND-Pulse is a secure, AI-enabled national knowledge ecosystem that connects land governance research, geospatial evidence, and policy experimentation for evidence-based decision-making.

## Features

- **Knowledge Repository** — Centralized store for research, policy papers, datasets, legal docs, case studies
- **AI Semantic Search** — Natural language discovery with RAG Q&A and citations
- **GIS Dashboard** — Interactive MapLibre maps with land use, dispute, climate, and DILRMP layers
- **Analytics Dashboards** — National KPIs, land use trends, dispute statistics
- **Collaborative Workspaces** — Shared research rooms with discussions
- **Policy Simulation** — What-if analysis for land governance reforms
- **Innovation Portal** — Hackathons, grants, pilots, competitions
- **Audit Trail** — Blockchain hash anchoring for document provenance
- **API Integrations** — DILRMP, Bhuvan, NAKSHA integration endpoints

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, MapLibre GL, Recharts |
| Backend | FastAPI, Python 3.11 |
| Database | PostgreSQL 16 + PostGIS + pgvector |
| AI/ML | sentence-transformers, PyMuPDF |
| Auth | JWT + RBAC (4 roles) |
| DevOps | Docker Compose |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend dev)
- Python 3.11+ (for local backend dev)

### Run with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Researcher | researcher@landpulse.gov.in | demo123 |
| Govt Official | official@landpulse.gov.in | demo123 |
| Institution Admin | admin@landpulse.gov.in | demo123 |
| Public | public@landpulse.gov.in | demo123 |

### Local Development (without Docker)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
# Requires PostgreSQL with PostGIS and pgvector
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```
SIH/
├── frontend/          # Next.js web application
├── backend/           # FastAPI REST API
├── data/seed/         # Sample documents and GeoJSON
├── data/references/   # Government initiative links
├── docs/              # Architecture, API spec, demo script
└── docker-compose.yml
```

## SIH Submission

- Problem Statement: SIH26019
- Theme: Blockchain & Cybersecurity
- Idea PPT: Use `SIH2026-IDEA-Presentation-Format(1).pptx` template (export to PDF)

## License

Built for Smart India Hackathon 2026.
