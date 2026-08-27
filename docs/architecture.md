# LAND-Pulse Architecture

## System Overview

LAND-Pulse follows a three-tier architecture with AI/ML and geospatial services.

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│  Dashboard │ Repository │ Search │ Maps │ Workspaces    │
└────────────────────────┬────────────────────────────────┘
                         │ REST API (JWT)
┌────────────────────────▼────────────────────────────────┐
│                    FastAPI Backend                       │
│  Auth │ Documents │ Search │ Geo │ Workspaces │ Audit   │
└───────┬─────────────┬──────────────┬─────────────────────┘
        │             │              │
   PostgreSQL     pgvector       File Storage
   + PostGIS     (embeddings)    (uploads/)
```

## Data Flow

### Document Upload Flow
1. User uploads PDF via frontend
2. Backend computes SHA-256 hash
3. File stored in uploads directory
4. Hash anchored to blockchain (simulated tx)
5. PDF text extracted (PyMuPDF)
6. Text chunked and embedded (sentence-transformers)
7. Embeddings stored in pgvector
8. Audit log entry created

### AI Search Flow
1. User submits natural language query
2. Query embedded with same model
3. Cosine similarity search against pgvector
4. Top-k chunks returned with document metadata
5. RAG mode: context assembled from top chunks with citations

### GIS Flow
1. District metrics stored in PostGIS-enabled PostgreSQL
2. GeoJSON geometries served via REST API
3. MapLibre GL renders choropleth layers client-side
4. Click district → fetch detailed KPIs

## Security Model

| Role | Permissions |
|------|-------------|
| Public | Read public documents, view dashboards, search |
| Researcher | Upload documents, create workspaces, full search |
| Govt Official | Upload, view audit logs, policy simulation |
| Institution Admin | All above + innovation portal management |

## Blockchain Integration

Document provenance uses SHA-256 hash anchoring:
- Hash computed on upload
- Simulated transaction hash generated for demo
- Tx hash displayed in repository and audit trail
- Production: anchor to Polygon smart contract

## External Integrations

- **DILRMP**: Digitization status API (mock with real KPI data)
- **Bhuvan**: WMS layer references for satellite imagery
- **NAKSHA**: Urban survey progress endpoint

## Deployment

Docker Compose stack:
- `db`: pgvector/pgvector:pg16
- `redis`: Redis 7
- `minio`: Object storage
- `backend`: FastAPI on port 8000
- `frontend`: Next.js on port 3000

Production: Deploy backend to Railway/Render, frontend to Vercel, database to managed PostgreSQL.
