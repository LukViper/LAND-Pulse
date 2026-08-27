# LAND-Pulse Demo Script (5 Minutes)

## Pre-Demo Setup
- Open http://localhost:3000
- Ensure backend is running (http://localhost:8000/health returns healthy)
- Have demo accounts ready

## Demo Flow

### 1. Login as Govt Official (30 sec)
- Click "Govt Official" demo account
- Lands on National Dashboard
- Highlight KPI cards: documents, districts, DILRMP completion, disputes
- Point out land use charts and dispute statistics

### 2. GIS Map Exploration (60 sec)
- Navigate to **GIS Maps**
- Toggle layers: Disputes → Climate Vulnerability → DILRMP Progress
- Click a district (e.g., Pune, Maharashtra)
- Show popup and detail panel with land use breakdown

### 3. AI Search (60 sec)
- Navigate to **AI Search**
- Switch to "Ask LAND-Pulse (RAG)"
- Query: "climate vulnerability land policy Maharashtra"
- Show answer with cited sources and similarity scores
- Switch to Semantic Search with "DILRMP digitization progress"

### 4. Document Upload with Blockchain (45 sec)
- Log out, login as **Researcher**
- Go to **Repository** → Upload Document
- Upload a PDF, show blockchain tx hash on the document card
- Navigate to **Audit Trail** to show immutable log entry

### 5. Collaborative Workspace (45 sec)
- Go to **Workspaces**
- Open "Maharashtra Land Policy Review"
- Show members, discussion thread
- Add a comment about policy findings

### 6. Policy Simulation (30 sec)
- Navigate to **Policy Simulation**
- Adjust sliders: Mutation days = 15, Digitalization = 90%
- Run simulation, show projected dispute reduction chart

### 7. API Integrations (30 sec)
- Go to **API Integrations**
- Show DILRMP, Bhuvan, NAKSHA endpoints
- Open Swagger docs at /docs

## Key Talking Points
- Aligns with DILRMP, NAKSHA, National Geospatial Mission
- Blockchain theme: hash anchoring + audit trail + RBAC
- AI enables evidence-based policymaking
- Scalable architecture for national rollout

## Backup
- Pre-record 3-5 min demo video if live demo fails
- Screenshots of each module in `docs/screenshots/`
