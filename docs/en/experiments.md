# Experiment Design & Champion Selection

Five models/baselines were evaluated on **Validation (`n = 3,602`)** locked on highest **Macro-F1** (tie-breaker: `accuracy`):

| Model | Val Macro-F1 | Val Accuracy | Val Balanced Acc |
| :--- | :---: | :---: | :---: |
| **`mlp_pytorch`** | **0.9982** | **0.9981** | **0.9985** |
| `logreg_balanced` | 0.9974 | 0.9975 | 0.9973 |
| `sgd_logloss` | 0.9962 | 0.9961 | 0.9959 |
| `rf_classifier` | 0.9798 | 0.9758 | 0.9803 |
| `baseline_majority` | 0.0320 | 0.2132 | 0.0909 |
