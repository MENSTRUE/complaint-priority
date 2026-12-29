# Methodology & Zero-Leakage Text Triage Pipeline

1. **Placeholder Normalization:** Replaces `{{...}}` template slots with `slot_token`, lowercases, and collapses whitespace.
2. **MD5 Deduplication + Stratified Split (70/15/15):** Removes `2,858` exact duplicates prior to splitting (`train: 16,809`, `val: 3,602`, `test: 3,603`, `cross_split_md5_overlap = 0`).
3. **Train-Only TF-IDF:** `TfidfVectorizer(ngram_range=(1, 2), max_features=6000, sublinear_tf=True, min_df=2)` fit exclusively on `train` → `4,637` features.
4. **ML vs SLA Policy Separation:** ONNX model predicts the 11 official support categories; a transparent business-rule layer (`priority_policy.json` + urgency keyword triggers) maps outputs to `P1/P2/P3` SLA tiers.
