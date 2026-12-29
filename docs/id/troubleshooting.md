# Troubleshooting

* **Error saat load `tfidf_vectorizer.joblib`:** Pastikan menggunakan `scikit-learn==1.6.1` di `backend/.venv`.
* **Sidebar menunjukkan `OFFLINE`:** Pastikan backend aktif di `http://127.0.0.1:8000/health` dan `CORS_ORIGINS` mengizinkan `http://localhost:5173`.
* **Error `422` saat upload CSV:** Pastikan CSV memiliki kolom `text` atau `instruction` (atau `complaint`/`message`/`body`) dan minimal 1 baris valid.
