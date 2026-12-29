# Backend — ComplaintPriority (FastAPI + ONNX Runtime CPU)

Backend modular berbasis **FastAPI** untuk menjalankan klasifikasi komplain pelanggan 11-kategori menggunakan `models/complaint_priority.onnx` (`CPUExecutionProvider`) dan `models/tfidf_vectorizer.joblib`, lalu menerapkan kebijakan SLA deterministik (`models/priority_policy.json`) dan eskalasi urgensi.

## Struktur Modul
* `app/main.py`: Inisialisasi FastAPI, CORS, dan *lifespan* untuk memuat `ComplaintPriorityEngine`.
* `app/core/config.py`: Konfigurasi berbasis `pydantic-settings` (membaca `.env`).
* `app/inference/engine.py`: Normalisasi placeholder `{{...}}` → `slot_token`, vektorisasi TF-IDF (`4.637` fitur), inferensi ONNX CPU + softmax, pemetaan `priority_policy.json`, deteksi *urgency triggers*, dan flag *human review*.
* `app/services/complaint_service.py`: Parsing CSV tiket (`text`/`instruction`, hingga 1.000 baris), penilaian 8 sampel uji, dan pembacaan metrik laporan.
* `app/api/routes/health.py`: `GET /health` dan `GET /api/v1/metrics`.
* `app/api/routes/complaint.py`: `GET /api/v1/samples`, `POST /api/v1/triage`, dan `POST /api/v1/batch-csv`.
* `app/schemas/complaint.py`: Kontrak skema Pydantic v2.

## API Endpoints
| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Status kesiapan ONNX, nama champion (`mlp_pytorch`), jumlah fitur (`4.637`), dan jumlah kelas (`11`). |
| `GET` | `/api/v1/metrics` | Mengembalikan JSON asli dari `reports/` serta `priority_policy.json`. |
| `GET` | `/api/v1/samples` | Menilai 8 tiket sampel dari `models/sample_complaints.json` dengan parameter `?confidence_floor=`. |
| `POST` | `/api/v1/triage` | Menilai 1 teks komplain secara *real-time* beserta Top-4 probabilitas, tier SLA, dan pemicu urgensi. |
| `POST` | `/api/v1/batch-csv` | Upload multipart `.csv` (maks. 5 MB, 1.000 baris) untuk menghasilkan antrean SLA terurut. |

## Setup, Run & Testing (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn app.main:app --reload --port 8000
```
**Status Pengujian Terverifikasi:** `5 passed in 9.56s` (Python 3.11.9, Windows).
