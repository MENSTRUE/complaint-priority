# System Architecture & API Contracts

* **Backend (`backend/app/`):** Modular FastAPI service (`routes` → `services` → `inference` → `ONNX Runtime CPU` + deterministic SLA policy).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS Obsidian Dark 3-Pane SLA Triage Console.
* **Core Endpoints:** `GET /health`, `GET /api/v1/metrics`, `GET /api/v1/samples`, `POST /api/v1/triage`, and `POST /api/v1/batch-csv`.
