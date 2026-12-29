# Reproducibility, Backup & Disaster Recovery

* **Reproducibility:** Global `SEED = 42` in `notebooks/day80_complaintpriority.ipynb` with SHA-256 verification via `reports/artifact_manifest.json` (`25/25` verified).
* **Fast Recovery (No Retraining):** Clone the repo, create a Python 3.11 venv in `backend/`, install `requirements.txt`, and run `uvicorn` + `npm run dev`.
* **Full Rebuild:** Re-download the Bitext dataset from Hugging Face in `dataset_provenance.md` and re-run the Kaggle notebook.
