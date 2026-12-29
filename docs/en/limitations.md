# Limitations & Claim Boundaries

1. **Semi-Synthetic English Corpus:** `0.9984` Macro-F1 reflects the clean Bitext English dataset; noisy multi-intent or non-English production tickets require retraining.
2. **Deterministic SLA Policy:** `P1/P2/P3` labels are mapped via transparent business rules (`priority_policy.json` + urgency keywords), not human-annotated priority ground truth.
3. **Batch Scale:** Capped at 1,000 tickets per CSV request (`5 MB`) in this local prototype.
4. **Scikit-Learn Pinning:** `models/tfidf_vectorizer.joblib` requires `scikit-learn==1.6.1`.
