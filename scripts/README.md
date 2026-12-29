# Scripts — Local CLI Utilities

* **`triage_complaints.py`**: Utilitas CLI untuk men-triage teks komplain tunggal atau batch CSV menjadi antrean SLA terurut (`P1/P2/P3`) menggunakan ONNX CPU.

### Contoh Penggunaan (PowerShell)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/triage_complaints.py --text "I was double charged and urgently need a refund"
python scripts/triage_complaints.py --csv complaints.csv --out sla_queue.csv --json
```
