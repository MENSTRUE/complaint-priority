# Arsitektur Sistem & Kontrak API

* **Backend (`backend/app/`):** FastAPI modular (`routes` → `services` → `inference` → `ONNX Runtime CPU` + *Policy Layer*).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS (Obsidian Dark 3-Pane SLA Triage Console).
* **Kontrak Utama:** `GET /api/v1/samples`, `POST /api/v1/triage` (triage teks *real-time* + Top-4 probabilitas), dan `POST /api/v1/batch-csv` (maks. 5 MB / 1.000 tiket).
