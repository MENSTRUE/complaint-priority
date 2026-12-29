# Metodologi & Zero-Leakage Text Triage Pipeline

1. **Normalisasi Placeholder:** Mengganti seluruh token `{{...}}` ke `slot_token`, *lowercasing*, dan pembersihan spasi ganda.
2. **Deduplikasi MD5 + Stratified Split (70/15/15):** `2.858` teks duplikat persis dihapus sebelum split (`train: 16.809`, `val: 3.602`, `test: 3.603`, `cross_split_md5_overlap = 0`).
3. **Train-Only TF-IDF:** `TfidfVectorizer(ngram_range=(1, 2), max_features=6000, sublinear_tf=True, min_df=2)` di-`fit` hanya pada `train` → `4.637` fitur.
4. **Pemisahan ML vs Kebijakan SLA:** Model ONNX memprediksi 11 kategori resmi; lapisan deterministik (`priority_policy.json` + deteksi kata kunci urgensi) memetakan hasil ke `P1/P2/P3` dan target SLA (`1h/4h/24h`).
