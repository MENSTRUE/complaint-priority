# Reports — Experiment Evidence & Audits

Seluruh file di direktori ini diekspor otomatis oleh `notebooks/day80_complaintpriority.ipynb`:
* `experiment_config.json`: Seed, hyperparameter TF-IDF/MLP, dan URL sumber hulu dataset.
* `auxiliary_sources_audit.json`: Audit ukuran, jumlah baris, dan kolom 3 file CSV input.
* `dataset_audit.json` & `split_summary.csv`: Jumlah komplain unik per kelas dan per split.
* `leakage_audit.json`: Bukti normalisasi placeholder, `2.858` duplikat dihapus, dan `cross_split_md5_overlap = 0`.
* `validation_comparison.csv` & `validation_selection.json`: Perbandingan 5 model/baseline dan penguncian champion `mlp_pytorch`.
* `test_metrics.json`, `test_per_class_metrics.csv`, `test_errors_top.csv`: Evaluasi held-out test (`n = 3.603`), 95% CI Macro-F1, metrik 11 kelas, dan daftar misklasifikasi.
* `onnx_validation.json`: Paritas ONNX (`max_abs_diff = 5.82e-10`, `median_ms_cpu = 0.1349 ms`).
* `artifact_manifest.json`: Daftar checksum SHA-256 untuk 25 artefak.
