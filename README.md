# Day 80 — ComplaintPriority: Customer Complaint Routing & SLA Priority Engine (ONNX CPU)

> **100 Days of Projects (Day 80/100)** · **Repository:** `https://github.com/MENSTRUE/complaint-priority`  
> **Dokumentasi Lengkap:** [Bahasa Indonesia (`docs/id/`)](docs/id/README.md) · [English (`docs/en/`)](docs/en/README.md)

[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-CPU%20IR10%20Opset17-7c3aed)](#7-model-artifacts-onnx-cpu--checksum)
[![Pytest](https://img.shields.io/badge/Backend%20Pytest-5%2F5%20Passed-10b981)](#9-instalasi-cara-menjalankan--pengujian-windows-powershell)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

---

## 1. Identitas Proyek & Executive Summary

**ComplaintPriority** adalah mesin perutean otomatis komplain pelanggan ke **11 kategori dukungan resmi** dan penentuan **SLA Priority Tier (`P1 Urgent / P2 High / P3 Standard`)** secara transparan berbasis **ONNX Runtime CPU** (`0.1349 ms` median per tiket), dilengkapi **FastAPI Backend**, **Obsidian Dark 3-Pane SLA Triage Command Center (React/TypeScript)**, **5 automated tests (`pytest`)**, serta **CLI lokal**.

* **Masalah Nyata:** Tim *Customer Support* menerima ratusan hingga ribuan pesan komplain setiap hari (pembayaran gagal, permintaan refund, pembatalan, kendala akun, hingga pertanyaan umum). Tanpa pengelompokan kategori otomatis dan pemetaan SLA yang konsisten, komplain kritis sering tertimbun di antrean biasa.
* **Champion Model:** `mlp_pytorch` (`ComplaintMLP` 4637→128→64→11, `SiLU`, `Dropout(0.30/0.15)`, weighted Cross-Entropy) — dipilih murni pada split **Validation** (`Macro-F1 = 0.9982`, `Accuracy = 0.9981`, `Balanced Acc = 0.9985`), mengungguli Logistic Regression (`0.9974`), SGD Log-Loss (`0.9962`), Random Forest (`0.9798`), dan Majority Baseline (`0.0320`).
* **Held-Out Test (`n = 3.603` tiket unik):** **Macro-F1 = `0.9984`** (95% Bootstrap CI `0.9968 – 0.9996`), **Accuracy = `0.9983`** lintas 11 kategori (semua kelas mencapai `F1 >= 0.9946`).
* **Zero-Leakage & Transparansi Kebijakan SLA:** Placeholder `{{...}}` dinormalisasi ke `slot_token`, `2.858` duplikat teks persis dibuang via MD5 sebelum *stratified split* 70/15/15 (`train: 16.809` | `val: 3.602` | `test: 3.603`, **`cross_split_md5_overlap = 0`**), dan `TfidfVectorizer` (`4.637` fitur n-gram 1–2) di-`fit` eksklusif pada split `train`. Model ONNX memprediksi 11 kategori resmi, lalu lapisan aturan bisnis deterministik (`models/priority_policy.json` + deteksi kata kunci urgensi) memetakan kategori ke tier SLA (`P1/P2/P3`) secara transparan.
* **ONNX CPU Parity:** `models/complaint_priority.onnx` (`IR=10`, `Opset=17`), `max_abs_diff = 5.82e-10` (`passed: true`), median latensi CPU **`0.1349 ms`**.

![ComplaintPriority — Obsidian Dark SLA Triage Console](assets/screenshots/Screenshot%202026-12-29%20084854.png)
*Tangkapan layar aktual aplikasi live (`http://localhost:5173`) terhubung ke FastAPI ONNX CPU (`http://127.0.0.1:8000`): menampilkan konsol Obsidian Dark 3-Pane dengan status `ONNX LIVE`, filter SLA (`P1 Urgent 1h` / `P2 High 4h` / `P3 Standard 24h`), slider `Auto-Route Floor`, *Live Customer Complaint Triage*, antrean tiket terurut dalam `1.608 ms`, grafik *Top-4 ONNX Class Probabilities*, serta kotak audit *Normalized Input & Policy*.*

---

## 2. Problem Statement, Target Users & Objectives

### Real-World Problem Statement
Dalam operasional *customer support* bervolume tinggi, antrean *First-In First-Out (FIFO)* membuat laporan mendesak seperti pembayaran gagal, dugaan *fraud*, permintaan *refund*, atau pembatalan pesanan tertahan di belakang pertanyaan umum. **ComplaintPriority** memisahkan secara tegas antara **klasifikasi ML 11-kategori** (ONNX CPU) dan **lapisan kebijakan SLA deterministik** (`priority_policy.json` + eskalasi kata kunci urgensi) agar tim operasional dapat mengaudit dan mengubah aturan SLA kapan saja tanpa harus melatih ulang model.

### Target Users & Use Cases
1. **Customer Support Lead / Triage Agent:** Memantau antrean komplain terurut dari `P1 → P2 → P3`, menguji teks komplain baru secara *real-time* di *Live Complaint Triage*, memeriksa *Top-4 Class Probabilities*, mengatur `Auto-Route Floor` untuk flag *Human Review*, serta mengekspor antrean SLA ke CSV.
2. **Developer / CX Automation Engineer:** Mengintegrasikan endpoint REST `/api/v1/triage`, `/api/v1/batch-csv`, atau CLI `scripts/triage_complaints.py` ke Zendesk/Freshdesk/Jira Service Management tanpa GPU.
3. **Researcher / Reviewer:** Mengaudit normalisasi placeholder `{{...}}`, deduplikasi MD5 (`2.858` duplikat dihapus, `0` overlap), transparansi pemisahan model ML vs kebijakan SLA, serta paritas ONNX CPU (`5.82e-10`).

### Objectives, Scope & Non-Goals
* **In-Scope:** Klasifikasi 11 kategori komplain berbahasa Inggris (`ACCOUNT`, `CANCEL`, `CONTACT`, `DELIVERY`, `FEEDBACK`, `INVOICE`, `ORDER`, `PAYMENT`, `REFUND`, `SHIPPING`, `SUBSCRIPTION`), pemetaan SLA deterministik (`P1 1h / P2 4h / P3 24h`), eskalasi kata kunci urgensi (`urgent`, `fraud`, `double charged`, `locked out`, `lawsuit`), flag *confidence floor*, dan *batch CSV triage* hingga 1.000 tiket.
* **Non-Goals:** Bukan *chatbot* penjawab otomatis (*generative reply*), tidak menggantikan investigasi *fraud* manusia, belum dilatih untuk teks komplain Bahasa Indonesia, dan tidak menyimpan pesan pelanggan ke database.

---

## 3. Before–Now–Next & Status Implementasi

| Fase | Status | Ringkasan |
| :--- | :--- | :--- |
| **Before** | Selesai | Triage komplain manual berbasis FIFO; eksperimen di Kaggle membandingkan 5 model/baseline (`baseline_majority`, `logreg_balanced`, `sgd_logloss`, `rf_classifier`, `mlp_pytorch`) pada `24.014` komplain unik. |
| **Now** | **Terverifikasi** | Pipeline Kaggle zero-leakage selesai (`Test Macro-F1 0.9984`, `Accuracy 0.9983`), ONNX CPU tervalidasi (`0.1349 ms`, `5.82e-10`), Backend FastAPI (`5/5 pytest passed`), Obsidian Dark 3-Pane Frontend (`npm run build` sukses + live screenshot), CLI lokal, dan dokumentasi bilingual lengkap. |
| **Next** | Direncanakan | Fine-tuning pada tiket *real-world* multi-intent & dwibahasa (Indonesia/Inggris), integrasi webhook helpdesk (Zendesk/Slack), kalibrasi suhu softmax (*Temperature Scaling*), dan deployment container Docker. |

### Matriks Kematangan Fitur
* ✅ **Berjalan & Teruji:** Inferensi ONNX CPU (`samples`, `triage`, `batch-csv`), normalisasi placeholder + *urgency escalation rules* + *human review floor*, `GET /health`, `GET /api/v1/metrics`, UI Obsidian Dark 3-Pane (Command Sidebar + Live Composer & Preset Chips + Ticket Stream + Top-4 Probability Inspector + Export CSV), `pytest` (5/5), `vite build`, CLI `scripts/triage_complaints.py`.
* ⏳ **Belum Diuji di Lingkungan Produksi:** Pengujian pada teks tiket panjang ber-noise/multi-bahasa, *load testing* ribuan tiket simultan, dan deployment cloud publik.
* 📋 **Direncanakan:** Autentikasi API, editor aturan `priority_policy.json` via UI admin, dan CI/CD GitHub Actions.

---

## 4. Arsitektur Sistem & Alur Inferensi

```mermaid
flowchart LR
  A[Customer Complaint Text / CSV] --> B[React + TS Obsidian SLA Triage Console :5173]
  B -->|REST JSON / Multipart CSV| C[FastAPI Backend :8000]
  C --> D[Placeholder Normalization + TF-IDF n-gram 1..2 -> 4,637 Features]
  D --> E[ONNX Runtime CPU: complaint_priority.onnx -> 11-Class Softmax]
  E --> F[Deterministic Policy Layer: priority_policy.json + Urgency Escalation -> P1/P2/P3 Queue]
```

Lihat juga diagram pipeline sumber di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [`docs/id/architecture.md`](docs/id/architecture.md).

---

## 5. Dataset Sources, Provenance & Audit (Sumber Hulu Asli)

Dataset mentah **tidak disimpan** di dalam repository Git ini sesuai standar kebersihan repo. Seluruh sumber hulu asli dapat diperoleh ulang langsung dari penyedia resminya:

| File Input | Peran | Sumber Hulu Asli | Lisensi | Volume |
| :--- | :--- | :--- | :--- | ---: |
| `bitext_support_complaints.csv` | **Korpus Utama** (Training / Validation / Test — 11 kategori & 27 intent) | [Hugging Face: Bitext Customer Support LLM Chatbot Training Dataset](https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset) | **CDLA-Sharing-1.0** | 26.872 baris (`24.014` unik pasca-MD5) |
| `banking77_train.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [Hugging Face: PolyAI/banking77](https://huggingface.co/datasets/PolyAI/banking77) | **CC BY 4.0** | 10.003 pesan perbankan (77 intent) |
| `indonlu_smsa_train.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [GitHub: IndoNLU (`train_preprocess.tsv`)](https://github.com/indobenchmark/indonlu) | Open Research | 11.000 teks sentimen Indonesia |

### Normalisasi Placeholder, Deduplikasi MD5 & Stratified Split (70/15/15)
* **Normalisasi Teks:** Mengubah ke huruf kecil, mengganti placeholder `{{...}}` menjadi `slot_token`, dan merapikan spasi ganda agar model tidak menghafal pola kurung kurawal mentah.
* **Zero-Leakage MD5 Deduplication + Stratified Split (`SEED = 42`):** `2.858` teks duplikat persis dihapus sebelum split → **`24.014` komplain unik** lintas `11` kategori:
  * `train`: **16.809** komplain (`11` kelas)
  * `val`: **3.602** komplain (`11` kelas)
  * `test`: **3.603** komplain (`11` kelas)
  * **`cross_split_md5_overlap`: `0`** (`verified_disjoint: true` pada [`reports/leakage_audit.json`](reports/leakage_audit.json)).

### Lapisan Kebijakan SLA Deterministik (`models/priority_policy.json`)
| Tier SLA | Target Respon | Kategori Dasar | Antrean Tujuan (*Routing Queue*) |
| :--- | :---: | :--- | :--- |
| **`P1 · URGENT`** | **1 Jam** | `PAYMENT`, `REFUND`, `CANCEL` | Billing & Payment Escalations · Refund & Disputes Desk · Retention & Cancellation Desk |
| **`P2 · HIGH`** | **4 Jam** | `ACCOUNT`, `ORDER`, `DELIVERY`, `INVOICE` | Account Access & Security · Order Operations · Fulfillment & Logistics · Finance & Invoicing |
| **`P3 · STANDARD`** | **24 Jam** | `SHIPPING`, `SUBSCRIPTION`, `FEEDBACK`, `CONTACT` | Shipping Support · Subscription Care · Customer Experience · General Support Triage |

*Eskalasi Otomatis:* Jika pesan mengandung sinyal urgensi eksplisit (`urgent/asap/emergency`, `fraud/double charged/unauthorized`, `locked out/hacked`, atau `lawyer/lawsuit/chargeback`), backend secara transparan menaikkan prioritas satu tingkat hingga `P1` dan menampilkan daftar pemicunya (*urgency triggers*) pada antarmuka.

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Distribusi 24.014 komplain unik pada 11 kategori resmi (kiri) dan pemetaan awal ke tier SLA `P1/P2/P3` (kanan).*

---

## 6. Metodologi, Eksperimen & Evaluasi

### Perbandingan 5 Model & Baseline pada Validation Split (`n = 3.602` komplain)
`TfidfVectorizer(ngram_range=(1, 2), max_features=6000, sublinear_tf=True, min_df=2)` di-`fit` **hanya pada split `train`**, menghasilkan **`4.637` fitur**. Champion dikunci murni pada **Validation Macro-F1 tertinggi** (tie-breaker: `accuracy`).

| Model | Trainable | Val Macro-F1 | Val Accuracy | Val Balanced Acc | Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`mlp_pytorch`** | Ya | **0.9982** | **0.9981** | **0.9985** | **Champion (Locked on Val)** |
| `logreg_balanced` | Ya | 0.9974 | 0.9975 | 0.9973 | Pembanding Linear |
| `sgd_logloss` | Ya | 0.9962 | 0.9961 | 0.9959 | Pembanding SGD |
| `rf_classifier` | Ya | 0.9798 | 0.9758 | 0.9803 | Pembanding Tree |
| `baseline_majority` | Tidak | 0.0320 | 0.2132 | 0.0909 | Baseline Mayoritas |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kurva training loss `mlp_pytorch` selama 16 epoch (kiri) dan perbandingan Validation Macro-F1 lintas 5 model/baseline pada 11 kategori komplain (kanan).*

### Hasil Final Held-Out Test (`n = 3.603` komplain unik, dievaluasi satu kali)
* **Macro-F1:** **`0.9984`** (95% Bootstrap CI: `0.9968 – 0.9996`)
* **Accuracy:** **`0.9983`**
* **Performa Per-Kategori (`reports/test_per_class_metrics.csv`):**

| Kategori | Base SLA | Precision | Recall | F1 | Support |
| :--- | :---: | :---: | :---: | :---: | ---: |
| `ACCOUNT` | P2 | 1.0000 | 1.0000 | 1.0000 | 769 |
| `CANCEL` | P1 | 1.0000 | 1.0000 | 1.0000 | 141 |
| `CONTACT` | P3 | 1.0000 | 1.0000 | 1.0000 | 295 |
| `DELIVERY` | P2 | 0.9959 | 1.0000 | 0.9980 | 244 |
| `FEEDBACK` | P3 | 0.9967 | 1.0000 | 0.9983 | 298 |
| `INVOICE` | P2 | 1.0000 | 1.0000 | 1.0000 | 270 |
| `ORDER` | P2 | 0.9956 | 0.9935 | 0.9946 | 460 |
| `PAYMENT` | P1 | 1.0000 | 1.0000 | 1.0000 | 298 |
| `REFUND` | P1 | 0.9948 | 0.9974 | 0.9961 | 387 |
| `SHIPPING` | P3 | 1.0000 | 0.9966 | 0.9983 | 292 |
| `SUBSCRIPTION` | P3 | 1.0000 | 0.9933 | 0.9966 | 149 |

* **Catatan Kejujuran Ilmiah (Mengapa Macro-F1 `0.9984`?):** Meskipun `2.858` duplikat persis sudah dibuang via MD5 (`0` overlap), korpus Bitext Customer Support merupakan dataset semi-sintetik dengan kosakata intent yang sangat bersih dan terpisah jelas antar kategori. Pada tiket dunia nyata yang penuh salah ketik, sarkasme, atau multi-intent dalam satu paragraf, akurasi akan lebih rendah sehingga fitur `Auto-Route Floor` untuk flag *human review* disediakan di aplikasi.

![Held-Out Test Confusion Matrix and Per-Category F1](assets/plots/03_test_evaluation.png)
*Confusion matrix 11-kelas pada held-out test (kiri) dan skor F1 per kategori pada `mlp_pytorch` (kanan).*

---

## 7. Model Artifacts, ONNX CPU & Checksum

Seluruh artefak tersimpan di `models/` & `reports/` dengan verifikasi SHA-256 pada [`reports/artifact_manifest.json`](reports/artifact_manifest.json) (**`25/25` artefak terverifikasi 100%**).

* **Model ONNX:** `models/complaint_priority.onnx` (`IR=10`, `Opset=17`, input `tfidf_features` `float32[batch, 4637]`, output `logits` 11 kelas).
* **Vectorizer, Policy & Metadata:** `models/tfidf_vectorizer.joblib` (memerlukan `scikit-learn==1.6.1`), `models/priority_policy.json`, `models/sample_complaints.json` (8 sampel dari held-out test), `models/model_metadata.json`.
* **Validasi Paritas ONNX (`reports/onnx_validation.json`):** `max_abs_diff = 5.8208e-10` (`passed: true`), median latensi CPU **`0.1349 ms`**.

---

## 8. Struktur Repository Aktual

```text
complaint-priority/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day80_complaintpriority.ipynb
├── models/
│   ├── README.md
│   ├── complaint_priority.onnx
│   ├── tfidf_vectorizer.joblib
│   ├── priority_policy.json
│   ├── mlp_pytorch.pt
│   ├── logreg_balanced.joblib
│   ├── sgd_logloss.joblib
│   ├── rf_classifier.joblib
│   ├── sample_complaints.json
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── plots/ (01_dataset_overview.png, 02_learning_curves.png, 03_test_evaluation.png)
│   ├── diagrams/ (inference_pipeline.mmd)
│   ├── screenshots/ (Screenshot 2026-12-29 084854.png)
│   └── examples/ (.gitkeep)
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── app/ (main.py, api/routes/, core/, inference/, schemas/, services/)
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (components/, pages/, hooks/, services/, types/, styles/)
├── scripts/
│   ├── README.md
│   └── triage_complaints.py
└── docs/
    ├── README.md
    ├── id/ (11 dokumen lengkap Bahasa Indonesia)
    └── en/ (11 dokumen lengkap English)
```

---

## 9. Instalasi, Cara Menjalankan & Pengujian (Windows PowerShell)

### Prasyarat
* Python **3.11** (teruji di Python 3.11.9) + `pip`
* Node.js **18+** & `npm`
* Tidak memerlukan GPU (100% CPU).

### Setup & Jalankan Tanpa Training Ulang
```powershell
git clone https://github.com/MENSTRUE/complaint-priority.git
cd complaint-priority

# 1. Backend Setup & Pytest (5/5 tests)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v

# 2. Jalankan Backend API (Terminal 1)
uvicorn app.main:app --reload --port 8000
```

```powershell
# 3. Frontend Setup & Dev Server (Terminal 2)
cd frontend
npm install
npm run build
npm run dev
```

### Triage Komplain & Ekspor Antrean SLA via CLI (Tanpa Menjalankan Server)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/triage_complaints.py --text "I was double charged and urgently need a refund"
python scripts/triage_complaints.py --csv complaints.csv --out sla_queue.csv --confidence-floor 0.60
```

---

## 10. Claim Boundaries, Known Limitations & Security

* **Korpus Semi-Sintetik Bahasa Inggris:** Model dilatih pada Bitext Customer Support (Bahasa Inggris). Penerapan pada komplain Bahasa Indonesia atau tiket *free-form* multi-intent memerlukan pelatihan ulang dengan korpus target.
* **Pemisahan ML & Kebijakan SLA:** Prioritas `P1/P2/P3` adalah hasil pemetaan deterministik `priority_policy.json` + pemicu kata kunci urgensi — bukan label prioritas manusia dari dataset asal.
* **Prototipe Penelitian & Privasi:** Prototipe siap demo lokal (belum ada autentikasi API atau database). Teks dan CSV komplain diproses 100% di memori CPU lokal dan tidak disimpan ke disk.

---

## 11. Navigasi Dokumentasi Lengkap & Lisensi

* **Panduan Agent:** [`AGENTS.md`](AGENTS.md) · [`backend/AGENTS.md`](backend/AGENTS.md) · [`frontend/AGENTS.md`](frontend/AGENTS.md)
* **Dokumentasi Komponen:** [`backend/README.md`](backend/README.md) · [`frontend/README.md`](frontend/README.md) · [`models/README.md`](models/README.md) · [`notebooks/README.md`](notebooks/README.md) · [`reports/README.md`](reports/README.md) · [`assets/README.md`](assets/README.md) · [`scripts/README.md`](scripts/README.md)
* **Dokumentasi Teknis Mendalam:** [`docs/id/README.md`](docs/id/README.md) (Bahasa Indonesia) · [`docs/en/README.md`](docs/en/README.md) (English)
* **Lisensi:** Kode proyek dirilis di bawah **[MIT License](LICENSE)**. Korpus utama Bitext Customer Support berlisensi **CDLA-Sharing-1.0**; Banking77 berlisensi **CC BY 4.0**.
