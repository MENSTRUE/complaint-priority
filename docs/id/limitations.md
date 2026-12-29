# Limitasi & Batasan Klaim

1. **Korpus Semi-Sintetik Inggris:** Skor `0.9984` berasal dari korpus Bitext berbahasa Inggris yang bersih; performa pada tiket *real-world* ber-noise atau Bahasa Indonesia memerlukan pelatihan ulang.
2. **Aturan SLA Deterministik:** Pemetaan `P1/P2/P3` adalah kebijakan bisnis (`priority_policy.json` + kata kunci urgensi), bukan label prioritas manusia dari dataset.
3. **Kapasitas Batch Lokal:** Dibatasi 1.000 tiket per permintaan CSV (`5 MB`) demi responsivitas lokal.
4. **Versi Scikit-Learn:** `models/tfidf_vectorizer.joblib` mensyaratkan `scikit-learn==1.6.1`.
