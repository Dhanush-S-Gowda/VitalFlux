# VitalFlux Hospital Intelligence Platform

VitalFlux is a full-stack operational intelligence platform for hospital networks. It couples a FastAPI + LangChain backend with a Vite/React frontend to give administrators live system telemetry, AI-guided actions, and collaborative surge preparedness across an entire metropolitan area.

## Vision

Healthcare systems rarely operate in isolation—neighboring hospitals experience similar environmental triggers, seasonal outbreaks, and staffing shortages. VitalFlux empowers every facility in a city to:

- Stream its operational signals into agentic workflows that reason about bottlenecks before they escalate.
- Share anonymized, aggregate insights with nearby hospitals so that sudden surges can be absorbed collaboratively.
- Keep human leaders in the loop through explainable insight banners, alert severity cues, and drill-down dashboards.

The long‑term goal is a self-healing hospital grid where AI agents coordinate resources, communicate risks, and surface playbooks that balance patient safety with operational efficiency.

## Feature Highlights

- **Agentic Insight Fabric** – AI agents continuously digest admissions, staffing, inventory, environmental telemetry, and city analytics to produce risk-scored recommendations.
- **Citywide Collaboration Layer** – Hospitals inside the same metro share anonymized KPIs (occupancy, diagnoses, medicine shortages) via `/cities/*` endpoints, enabling joint surge playbooks.
- **Rich Operational Dashboards** – React pages for departments, patients, staff, inventory, environmental data, city intelligence, and alerts. Each page embeds an `InsightBanner` showing cached agent output plus precise timestamps.
- **Alert Severity System** – Visual severity codings (Critical/Warning/Info) across cards and rows so operators can triage instantly.
- **Deterministic Seeding** – `seed_fresh.py` bootstraps eleven Mumbai hospitals with realistic staff rosters, diagnoses, admissions, environment signals, and alerts for demo or testing work.
- **Insight Caching & Invalidations** – AI responses persist in SQLite; write operations mark only relevant insight buckets as stale, preventing unnecessary LLM calls while guaranteeing freshness after data changes.

## Agent Fabric (9 cooperating agents)

| # | Agent | Scope | Key Outputs |
|---|-------|-------|-------------|
| 1 | **Department Operations Agent** | Capacity & occupancy per unit | Utilization spikes, surge prep tasks |
| 2 | **Patient Flow Agent** | Demographics + admission cadence | Cohort imbalances, triage priorities |
| 3 | **Clinical Workforce Agent** | Staffing, role mixes, utilization | Burnout risk, redeployment advice |
| 4 | **Pharmacy & Supplies Agent** | Medicine inventory & expirations | Low-stock alerts, reorder prompts |
| 5 | **Enviro-Health Agent** | Local AQI and microclimate data | Environmental risk signals, ward protocols |
| 6 | **City Situational Agent** | Aggregated multi-hospital stats | City health pulse, cross-hospital coordination |
| 7 | **Hospital Meta Agent** | Synthesizes all sub-reports | Executive summary, global risk level, hospital-wide action items |
| 8 | **Surge Prediction Agent** | Combines admissions + environment | Near-term surge probability, affected departments |
| 9 | **Main Orchestrator Agent** | Department-specific LangChain subagents (legacy pipeline) | Multi-agent storyline plus auto-generated alerts |

Every page-level insight is stored in `InsightCache` with timestamps; the meta agent only re-runs when sub-agents report new data. Insights can be re-generated manually by mutating underlying data (e.g., add staff, resolve alerts) or by clearing the cache table.

## Architecture Overview

```
┌──────────────────────────┐     ┌──────────────────────────┐
│  React + Vite Frontend   │────▶│ FastAPI Backend          │
│  • InsightBanner widgets │◀────│ • CRUD + analytics APIs  │
│  • Dashboards & alerts   │     │ • LangChain agents       │
└────────────┬─────────────┘     └────────────┬─────────────┘
             │                                 │
             ▼                                 ▼
      Browser Fetch API                SQLite (hms.db)
                                         │
                                         ├─ Structured data: hospitals, staff, patients, meds
                                         └─ Cached AI artifacts: ai_analysis, insight_cache
```

## Data Collaboration & Privacy

- All `/cities/{city}/analytics/*` endpoints aggregate across the hospital IDs mapped to that city via `CityAnalytics`.
- Personally identifiable patient data never leaves the originating hospital scope; city endpoints expose only counts, averages, or anonymized shortages.
- Nearby hospitals can subscribe to shared AI insight summaries (e.g., “Cardiology surge forming in Western corridor”) without accessing raw patient identifiers, allowing faster regional coordination for sudden spikes.

## Backend

- **Framework:** FastAPI, SQLAlchemy ORM, LangChain (Gemini 2.5 Flash).
- **Key modules:**
  - `main.py` – API definitions, CORS, endpoint orchestration, cache invalidation hooks.
  - `page_insights.py` – Agent classes, prompt templates, caching, and `mark_insights_stale` helper.
  - `city_analytics.py` – Cross-hospital aggregations for admissions, diagnoses, alerts, and shortages.
  - `multi_agent_system.py`, `agents.py` – Surge prediction and deep multi-agent analysis.
  - `seed_fresh.py` – Mumbai seeding utility creating 11 hospitals, 589 staff, 277 patients, 33 alerts.
- **Environment:** set `GOOGLE_API_KEY` before running the backend to enable Gemini-powered agents.

### Running the backend
```bash
cd backend
python -m venv venv && source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed_fresh.py  # optional demo reset
uvicorn main:app --reload
```

## Frontend

- **Framework:** React + TypeScript + Vite.
- **Key components:**
  - `App.tsx` – Router, sidebar navigation, persisted auth.
  - `components/InsightBanner.tsx` – Fetches `/hospitals/{id}/insights/*` endpoints and renders timestamps, risk badges, signals, precautions, and action lists.
  - Dashboards (`DepartmentDashboard.tsx`, `PatientsManagement.tsx`, `StaffManagement.tsx`, `InventoryManagement.tsx`, `EnvironmentalData.tsx`, `RegionalData.tsx`, `CityDashboard.tsx`, `AlertsCenter.tsx`).
- **Styling:** Tailwind-like utility classes with custom fonts (Playfair, Helvetica, Coolvetica) and a neutral palette with neon highlights.

### Running the frontend
```bash
cd frontend
npm install
npm run dev
```
By default the UI expects the backend at `http://localhost:8000`; override with `VITE_BACKEND_URL` in `.env` if needed.

## Database Seeding

`backend/seed_fresh.py` deletes `hms.db`, recreates schema (including `InsightCache`), and populates:
- 11 Mumbai hospitals with GPS coordinates and area codes.
- 5 rotating departments per hospital drawing from Emergency/Cardiology/Pulmonology/etc.
- Role-specific staffing bands (Doctors, Nurses, Admin, Housekeeping) with randomized shifts.
- Patients with diagnosed diseases, symptom text, emergency contacts, and ad-hoc admissions.
- Medicines, alerts, and environment snapshots per hospital.

Run it whenever you need fresh demo data:
```bash
cd backend
python seed_fresh.py
```

## Key API Surface

| Endpoint | Purpose |
|----------|---------|
| `/hospitals/{id}/departments|patients|staff|medicines|alerts` | CRUD + listings.
| `/hospitals/{id}/env-data` | Manual or automatic environmental readings, auto-generating pollution alerts.
| `/hospitals/{id}/analytics/surge-prediction` | Runs the Surge Prediction Agent and stores results in `ai_analysis`.
| `/hospitals/{id}/analytics/multi-agent-analysis` | Legacy orchestrator coordinating department agents and raising alerts.
| `/hospitals/{id}/insights/*` | Department, patient, staff, inventory, environmental, city, and master AI insight endpoints (cache-aware).
| `/cities/{city}/analytics/*` | Aggregated stats, trending diagnoses, admission trends, environmental data, alerts, and medicine shortages across a metro.

## Insight Lifecycle

1. Frontend loads a page and invokes its matching `/hospitals/{id}/insights/{topic}` endpoint.
2. Backend checks `InsightCache` to see if a fresh payload exists; if not, it builds context from SQL data and prompts the relevant agent.
3. When the user mutates data (e.g., adds staff, resolves alerts, updates inventory), `mark_insights_stale` flags only the affected insight keys. The next fetch regenerates those insights and cascades freshness into the master meta-report.

## Collaborative Surge Response

- Shared city analytics mean that if AQI spikes in Navi Mumbai, every hospital subscribed to the city feed receives the same anonymized warning and can activate respiratory protocols proactively.
- The City Situational Agent weaves these shared metrics into its report so hospital leaders see not only their own risks but also how neighbors are trending, enabling load balancing of beds or staff before crisis levels hit.

## Future Roadmap

- WebSocket push updates for live alerting without polling.
- Fine-grained RBAC and audit logging for compliance.
- Federated learning hooks so hospitals can contribute to shared models without exposing raw PHI.
- Auto-refresh buttons per InsightBanner for manual overrides.

---
Built with ❤️ to help hospital networks act faster, collaborate smarter, and keep patients safer through explainable, agentic intelligence.
