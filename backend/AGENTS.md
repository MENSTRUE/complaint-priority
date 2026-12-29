# backend/AGENTS.md

* Pertahankan `scikit-learn==1.6.1` agar kompatibel dengan `models/tfidf_vectorizer.joblib`.
* Pastikan normalisasi `{{...}} -> slot_token` di `app/inference/engine.py` selalu identik dengan `notebooks/day80_complaintpriority.ipynb`.
* Jalankan `python -m pytest -v` sebelum commit.
