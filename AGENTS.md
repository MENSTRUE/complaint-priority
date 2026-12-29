# AGENTS.md — Engineering Rules for AI Coding Agents (Day 80: ComplaintPriority)

## 1. Project Context & Source-of-Truth Priority
Proyek ini adalah **Day 80/100 — ComplaintPriority** (Customer Complaint Routing & SLA Priority Engine, ONNX CPU).
Urutan prioritas *source-of-truth*:
1. Artefak aktual hasil eksekusi (`models/model_metadata.json`, `models/priority_policy.json`, `reports/test_metrics.json`, `reports/leakage_audit.json`, `reports/onnx_validation.json`, `reports/artifact_manifest.json`).
2. Kode sumber aktual (`backend/app/`, `frontend/src/`, `scripts/`, `notebooks/day80_complaintpriority.ipynb`).
3. Dokumentasi (`README.md`, `docs/id/`, `docs/en/`).

## 2. Filesystem Invariants (Fixed Standard)
* **DILARANG** menghapus atau mengganti nama folder utama: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
* **DILARANG** membuat folder `datasets/` atau meng-commit dataset mentah ke Git.
* **DILARANG** mencampur korpus sekunder (`banking77`, `indonlu_smsa`) ke dalam evaluasi model 11-kelas Bitext tanpa eksperimen baru yang terpisah.

## 3. Scientific Integrity & Prohibited Actions
* Selalu nyatakan secara jujur bahwa `P1/P2/P3` adalah lapisan kebijakan deterministik (`priority_policy.json` + keyword urgency triggers) di atas prediksi 11 kategori ML, bukan label ground-truth prioritas manusia dari dataset asal.
* Selalu jelaskan konteks semi-sintetik Bitext di balik skor `Macro-F1 0.9984`.
* Jangan mengarang metrik atau mengklaim fitur berjalan sebelum `python -m pytest -v` dan `npm run build` lulus.
* Jangan melakukan *retraining* jika `models/complaint_priority.onnx` dan `models/tfidf_vectorizer.joblib` sudah lolos verifikasi SHA-256.

## 4. Coding, Testing & Security Standards
* **Backend (`backend/`):** Python 3.11, FastAPI, Pydantic v2, `scikit-learn==1.6.1`, `onnxruntime` CPU. Wajib lulus `python -m pytest -v`.
* **Frontend (`frontend/`):** React 18, TypeScript strict, Vite, Tailwind CSS (Obsidian Dark 3-Pane). Wajib lulus `npm run build`.
* **Security:** Validasi ekstensi `.csv`, batas 5 MB, batas 1.000 baris per permintaan batch, dan jangan menyimpan pesan pelanggan ke disk.

## 5. Documentation Synchronization & Git Hygiene
* Sinkronkan `README.md`, README komponen, `docs/id/`, dan `docs/en/` secara setara setiap kali ada perubahan.
* Gunakan *Conventional Commits* (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
