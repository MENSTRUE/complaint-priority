# Model Card — ComplaintPriority (`mlp_pytorch` ONNX)

* **Intended Use:** Membantu tim *customer support* merutekan pesan komplain berbahasa Inggris ke 11 antrean resmi dan memprioritaskan target SLA secara konsisten.
* **Out-of-Scope Use:** Pengambilan keputusan hukum/finansial otomatis tanpa peninjauan agen, atau pemrosesan komplain non-Inggris tanpa pelatihan ulang.
* **Arsitektur:** PyTorch `ComplaintMLP` (`4637 → 128 → 64 → 11`, `SiLU`, `Dropout(0.30/0.15)`), diekspor ke `models/complaint_priority.onnx` (`IR=10`, `Opset=17`).
* **Performa Held-Out Test (`n = 3.603`):** Macro-F1 `0.9984` (95% CI `0.9968–0.9996`), Accuracy `0.9983`.
