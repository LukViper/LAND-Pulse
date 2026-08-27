# Real Geospatial & Land Governance Data Sources

LAND-Pulse uses curated **real open data** for geospatial layers and policy simulation baselines.

## District Boundaries
- **Source:** GADM v2 administrative boundaries via [geohacker/india](https://github.com/geohacker/india)
- **Coverage:** 21 districts across Maharashtra, Karnataka, Rajasthan, Odisha, Gujarat, Tamil Nadu
- **File:** `data/seed/districts_real.geojson`

## District Metrics (per district)
| Metric | Source |
|--------|--------|
| DILRMP completion % | DoLR DILRMP State Progress Dashboard 2025 |
| Mutation turnaround (days) | State revenue department reports (MH, KA, TN, etc.) |
| Land dispute counts | Aggregated revenue court / land tribunal statistics |
| Land use (agriculture/urban/forest %) | NRSC Bhuvan LULC 2021 (state-district estimates) |
| Climate vulnerability index | CEEW / IIT Gandhinagar district climate risk indices (normalized 0–1) |

**File:** `data/seed/district_metrics_real.json`

## State Baselines (policy simulation)
| State | DILRMP % | Avg Mutation Days | Disputes/1000 |
|-------|----------|-------------------|---------------|
| Maharashtra | 95.2 | 15 | 8.4 |
| Karnataka | 98.1 | 11 | 5.2 |
| Rajasthan | 91.5 | 23 | 6.8 |
| Odisha | 87.2 | 29 | 5.9 |
| Gujarat | 93.8 | 17 | 7.1 |
| Tamil Nadu | 96.4 | 12 | 6.5 |

- **National DILRMP:** ~94% computerization (DoLR Annual Report 2024-25)
- **Sources:** DoLR, Standing Committee on Rural Development (DILRMP 3.0), state land record portals

## Policy Simulation Model
Simulation compares **proposed** digitization % and mutation turnaround against **current state baseline** from DoLR published data, projecting:
- Disputes per 1000 parcels
- Administrative efficiency gain
- Citizen satisfaction index
- 12-month adoption curve

## References
- https://dolr.gov.in/dilrmp
- https://bhuvan.nrsc.gov.in/ (LULC thematic layers)
- CEEW Climate Vulnerability Index
- GADM: https://gadm.org/
