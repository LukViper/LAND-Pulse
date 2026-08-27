# LAND-Pulse API Specification

Base URL: `http://localhost:8000/api/v1`

Full interactive docs: `http://localhost:8000/docs`

## Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login with email/password, returns JWT |
| POST | `/auth/register` | Register new user |
| GET | `/auth/me` | Get current user profile |
| GET | `/auth/demo-accounts` | List demo accounts for judges |

## Repository

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/documents` | List documents (filter by category, search) |
| GET | `/documents/{id}` | Get document metadata |
| POST | `/documents/upload` | Upload document (multipart form) |
| GET | `/documents/{id}/related` | Get semantically related documents |
| GET | `/documents/{id}/download` | Download document file |

## AI Search

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/search` | Semantic search across repository |
| POST | `/search/ask` | RAG Q&A with source citations |

## Geospatial

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/geo/kpis` | National KPI dashboard data |
| GET | `/geo/land-use-trends` | State-level land use statistics |
| GET | `/geo/dispute-stats` | Dispute counts by state |
| GET | `/geo/districts?layer=` | GeoJSON district layers |
| GET | `/geo/districts/{code}` | District detail KPIs |
| POST | `/geo/policy-simulation` | Run policy what-if simulation |

## Workspaces

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/workspaces` | List user's workspaces |
| POST | `/workspaces` | Create workspace |
| GET | `/workspaces/{id}` | Get workspace with members/comments |
| POST | `/workspaces/{id}/comments` | Add comment |
| POST | `/workspaces/{id}/documents/{doc_id}` | Attach document |

## Innovation & Audit

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/innovation` | List innovation portal items |
| POST | `/innovation` | Create item (admin only) |
| GET | `/audit-logs` | Security audit trail (official/admin) |
| GET | `/integrations` | List integration endpoints |
| GET | `/integrations/dilrmp/status` | DILRMP sync status |
| GET | `/integrations/bhuvan/layers` | Bhuvan WMS layers |
| GET | `/integrations/naksha/cities` | NAKSHA survey progress |
