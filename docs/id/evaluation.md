# Evaluasi Held-Out Test & Error Analysis

* **Test Set:** `3.603` komplain unik lintas `11` kategori (`0` overlap MD5 dengan train/val).
* **Metrik Agregat:** Macro-F1 `0.9984` (95% CI `0.9968–0.9996`), Accuracy `0.9983`.
* **Performa Per-Kelas:** Lima kategori (`ACCOUNT`, `CANCEL`, `CONTACT`, `INVOICE`, `PAYMENT`) mencapai `F1 = 1.0000`, dan kelas terendah (`ORDER`) tetap `F1 = 0.9946`.
* **ONNX CPU Parity:** `max_abs_diff = 5.82e-10`, median latensi **`0.1349 ms`**.
* **Catatan Ilmiah:** Akurasi sangat tinggi mencerminkan struktur korpus Bitext yang bersih; pada tiket produksi penuh noise, gunakan slider `Auto-Route Floor` untuk menandai prediksi berkeyakinan rendah.
