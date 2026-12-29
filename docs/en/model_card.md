# Model Card — ComplaintPriority (`mlp_pytorch` ONNX)

* **Intended Use:** Assist customer support teams in routing English complaint tickets across 11 support queues with consistent SLA prioritization.
* **Out-of-Scope Use:** Automated legal/financial resolutions without agent review, or non-English complaints without domain retraining.
* **Architecture:** PyTorch `ComplaintMLP` (`4637 → 128 → 64 → 11`, `SiLU`, `Dropout(0.30/0.15)`), exported to `models/complaint_priority.onnx` (`IR=10`, `Opset=17`).
* **Held-Out Test (`n = 3,603`):** Macro-F1 `0.9984` (95% CI `0.9968–0.9996`), Accuracy `0.9983`.
