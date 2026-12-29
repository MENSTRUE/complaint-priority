# Dataset Provenance & Dataset Card

## Sumber Hulu Asli (100% Terverifikasi)
1. **Korpus Utama (`bitext_support_complaints.csv` — 26.872 baris, 24.014 unik):**
   * **URL Hulu:** https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset
   * **Lisensi:** **CDLA-Sharing-1.0**.
   * **Peran:** Training, validation, dan held-out test untuk 11 kategori komplain resmi.
2. **Korpus Sekunder 1 (`banking77_train.csv` — 10.003 baris, 77 intent):**
   * **URL Hulu:** https://huggingface.co/datasets/PolyAI/banking77 · **CC BY 4.0**. Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.
3. **Korpus Sekunder 2 (`indonlu_smsa_train.csv` — 11.000 baris):**
   * **URL Hulu:** https://github.com/indobenchmark/indonlu (`train_preprocess.tsv`). Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.

## Cara Memperoleh Kembali Dataset
Unduh dataset Bitext Customer Support dari Hugging Face di atas, simpan kolom `instruction`, `category`, `intent` sebagai `bitext_support_complaints.csv`, lalu letakkan di direktori input notebook (`day80_complaintpriority/`).
