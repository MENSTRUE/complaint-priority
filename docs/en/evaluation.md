# Held-Out Test Evaluation & Error Analysis

* **Test Set:** `3,603` unique complaints across `11` categories (`0` MD5 overlap).
* **Metrics:** Macro-F1 `0.9984` (95% CI `0.9968–0.9996`), Accuracy `0.9983`.
* **ONNX CPU Parity:** `max_abs_diff = 5.82e-10`, median CPU latency **`0.1349 ms`**.
* **Scientific Note:** High test F1 reflects the clean, well-separated phrasing of the Bitext corpus; noisy real-world tickets should leverage the `Auto-Route Floor` human-review flag.
