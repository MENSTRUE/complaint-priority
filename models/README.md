# Models Registry — Day 80 ComplaintPriority

Direktori ini menyimpan artefak model terverifikasi hasil eksekusi Kaggle (`notebooks/day80_complaintpriority.ipynb`).

| File | Deskripsi | Peran di Produksi Lokal |
| :--- | :--- | :--- |
| `complaint_priority.onnx` | Champion `mlp_pytorch` (`IR=10`, `Opset=17`, input `tfidf_features` `[batch, 4637]`) | **Aktif (ONNX Runtime CPU)** |
| `tfidf_vectorizer.joblib` | `TfidfVectorizer` (train-only, n-gram 1–2, 4.637 fitur) & daftar 11 kelas | **Aktif (Preprocessing)** |
| `priority_policy.json` | Kebijakan deterministik pemetaan 11 kategori ke tier SLA (`P1/P2/P3`) & antrean | **Aktif (Business Policy)** |
| `sample_complaints.json` | 8 komplain sampel dari held-out test untuk demo Command Center | **Aktif (Demo Samples)** |
| `model_metadata.json` | Metadata champion, kebijakan SLA, metrik test, dan validasi ONNX | **Aktif (Metadata)** |
| `mlp_pytorch.pt` | State dict PyTorch `ComplaintMLP` | Arsip eksperimen |
| `logreg_balanced.joblib` | Checkpoint pembanding Logistic Regression | Arsip eksperimen |
| `sgd_logloss.joblib` | Checkpoint pembanding SGD Log-Loss | Arsip eksperimen |
| `rf_classifier.joblib` | Checkpoint pembanding Random Forest | Arsip eksperimen |

## Verifikasi Integritas (SHA-256)
Seluruh checksum SHA-256 tercatat pada [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json) (`25/25` terverifikasi). Inferensi tanpa training ulang dijalankan melalui `backend/` atau `scripts/triage_complaints.py`.
