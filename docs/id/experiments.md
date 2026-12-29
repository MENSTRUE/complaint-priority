# Desain Eksperimen & Pemilihan Champion

Lima model/baseline dibandingkan pada split **Validation (`n = 3.602`)** dengan penguncian **Macro-F1 tertinggi** (tie-breaker: `accuracy`):

| Model | Val Macro-F1 | Val Accuracy | Val Balanced Acc |
| :--- | :---: | :---: | :---: |
| **`mlp_pytorch`** | **0.9982** | **0.9981** | **0.9985** |
| `logreg_balanced` | 0.9974 | 0.9975 | 0.9973 |
| `sgd_logloss` | 0.9962 | 0.9961 | 0.9959 |
| `rf_classifier` | 0.9798 | 0.9758 | 0.9803 |
| `baseline_majority` | 0.0320 | 0.2132 | 0.0909 |

**Alasan Pemilihan:** `mlp_pytorch` unggul di seluruh metrik validasi (`Macro-F1 0.9982`, `Balanced Acc 0.9985`) dengan paritas ONNX CPU `5.82e-10` dan latensi `0.1349 ms`.
