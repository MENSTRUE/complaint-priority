import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.engine import ComplaintPriorityEngine  # noqa: E402
from app.services.complaint_service import ComplaintService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Day 80 — ComplaintPriority Triage & SLA CLI (ONNX CPU)")
    parser.add_argument("--text", help="Single complaint text to triage")
    parser.add_argument("--csv", dest="csv_in", help="Optional CSV with 'text' or 'instruction' column")
    parser.add_argument("--out", dest="csv_out", help="Optional output CSV path for routed SLA queue")
    parser.add_argument("--confidence-floor", type=float, default=0.60, help="Human-review confidence floor")
    parser.add_argument("--json", action="store_true", help="Print JSON output")
    args = parser.parse_args()

    engine = ComplaintPriorityEngine(models_dir=ROOT / "models", default_confidence_floor=args.confidence_floor)
    engine.load()
    service = ComplaintService(engine=engine, reports_dir=ROOT / "reports")

    if args.text:
        res = service.triage_single(args.text, confidence_floor=args.confidence_floor)
        if args.json:
            print(json.dumps(res, indent=2))
        else:
            print(f"[{res['final_priority']} · {res['tier']} ({res['sla_hours']}h SLA)] {res['predicted_category']} ({res['confidence']*100:.1f}%) -> {res['routing_queue']}")
        return

    if args.csv_in:
        res = service.triage_csv(Path(args.csv_in).read_bytes(), confidence_floor=args.confidence_floor)
    else:
        res = service.get_sample_inbox(confidence_floor=args.confidence_floor)

    if args.csv_out and res["tickets"]:
        cols = ["ticket_id", "final_priority", "tier", "sla_hours", "predicted_category", "confidence", "routing_queue", "escalated_by_urgency"]
        with Path(args.csv_out).open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=cols)
            writer.writeheader()
            for item in res["tickets"]:
                writer.writerow({k: item[k] for k in cols})

    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Tickets Triaged : {res['total_tickets']} ({res['latency_ms']} ms)")
        print(f"SLA Split       : P1={res['p1_count']} | P2={res['p2_count']} | P3={res['p3_count']} (Escalated: {res['escalated_count']})")


if __name__ == "__main__":
    main()
