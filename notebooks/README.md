# Notebooks — Day 80 ComplaintPriority

* **`day80_complaintpriority.ipynb`**: Notebook eksperimen lengkap yang dijalankan di Kaggle (Python 3.13.16, PyTorch 2.11.0+cu130, `SEED=42`).
* **Alur Eksekusi:**
  1. Audit 3 file dataset (`bitext_support_complaints.csv`, `banking77_train.csv`, `indonlu_smsa_train.csv`).
  2. Normalisasi `{{...}} -> slot_token`, deduplikasi MD5 (`2.858` duplikat dihapus → `24.014` unik), dan *stratified split* 70/15/15 (`0` overlap).
  3. `TfidfVectorizer` train-only (`4.637` fitur) & perbandingan 5 model/baseline pada `val`, penguncian champion `mlp_pytorch` (`Val Macro-F1 = 0.9982`).
  4. Evaluasi held-out test (`n=3.603`, Macro-F1 `0.9984`, Accuracy `0.9983`), ekspor ONNX CPU (`0.1349 ms`, `5.82e-10`), dan pembuatan `day80_complaintpriority_artifacts.zip`.
