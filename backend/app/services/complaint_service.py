import csv
import io
import json
import time
from pathlib import Path
from typing import Any

from app.inference.engine import ComplaintPriorityEngine


class ComplaintService:
    def __init__(self, engine: ComplaintPriorityEngine, reports_dir: Path) -> None:
        self.engine = engine
        self.reports_dir = reports_dir

    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if self.engine.ready else "loading",
            "onnx_ready": self.engine.ready,
            "champion_model": self.engine.champion_model,
            "input_name": self.engine.input_name,
            "n_features": self.engine.n_features,
            "n_classes": len(self.engine.classes),
            "confidence_floor": self.engine.default_confidence_floor,
        }

    def get_metrics(self) -> dict[str, Any]:
        def _read(name: str) -> dict[str, Any]:
            p = self.reports_dir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

        return {
            "test_metrics": _read("test_metrics.json"),
            "validation_selection": _read("validation_selection.json"),
            "leakage_audit": _read("leakage_audit.json"),
            "onnx_validation": _read("onnx_validation.json"),
            "dataset_audit": _read("dataset_audit.json"),
            "priority_policy": self.engine.priority_policy,
        }

    def get_sample_inbox(self, confidence_floor: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        samples = self.engine.sample_complaints
        if not samples:
            raise ValueError("No sample complaints available.")
        texts = [str(s["text"]) for s in samples]
        ids = [f"TKT-80-{i+1:03d}" for i in range(len(samples))]
        trues = [s.get("true_category") for s in samples]
        intents = [s.get("intent") for s in samples]
        triaged = self.engine.triage_batch(
            texts,
            ticket_ids=ids,
            confidence_floor=confidence_floor,
            true_categories=trues,
            intents=intents,
        )
        return self._summarize(triaged, confidence_floor, t0)

    def triage_single(
        self,
        text: str,
        ticket_id: str | None = None,
        confidence_floor: float | None = None,
    ) -> dict[str, Any]:
        tid = ticket_id.strip() if ticket_id and ticket_id.strip() else f"TKT-LIVE-{int(time.time()) % 10000:04d}"
        return self.engine.triage_batch([text], ticket_ids=[tid], confidence_floor=confidence_floor)[0]

    def triage_csv(
        self,
        csv_bytes: bytes,
        confidence_floor: float | None = None,
        max_rows: int = 1000,
    ) -> dict[str, Any]:
        t0 = time.perf_counter()
        text = csv_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("CSV must contain a header row.")

        text_col = None
        for cand in ("text", "instruction", "complaint", "message", "body"):
            for fn in reader.fieldnames:
                if fn.strip().lower() == cand:
                    text_col = fn
                    break
            if text_col:
                break
        if not text_col:
            raise ValueError("CSV must include a 'text' or 'instruction' column.")

        texts: list[str] = []
        ids: list[str] = []
        trues: list[str | None] = []
        for idx, row in enumerate(reader, start=1):
            body = str(row.get(text_col) or "").strip()
            if len(body) < 3:
                continue
            tid = str(row.get("ticket_id") or row.get("id") or f"TKT-CSV-{idx:04d}").strip()
            true_cat = row.get("category") or row.get("true_category")
            texts.append(body)
            ids.append(tid)
            trues.append(str(true_cat).strip().upper() if true_cat else None)
            if len(texts) >= max_rows:
                break

        if not texts:
            raise ValueError("CSV contains no valid complaint texts.")

        triaged = self.engine.triage_batch(
            texts,
            ticket_ids=ids,
            confidence_floor=confidence_floor,
            true_categories=trues,
        )
        return self._summarize(triaged, confidence_floor, t0)

    def _summarize(self, tickets: list[dict[str, Any]], confidence_floor: float | None, t0: float) -> dict[str, Any]:
        prio_rank = {"P1": 0, "P2": 1, "P3": 2}
        tickets.sort(key=lambda x: (prio_rank[x["final_priority"]], -x["confidence"]))
        floor = self.engine.default_confidence_floor if confidence_floor is None else float(confidence_floor)
        return {
            "total_tickets": len(tickets),
            "p1_count": sum(1 for t in tickets if t["final_priority"] == "P1"),
            "p2_count": sum(1 for t in tickets if t["final_priority"] == "P2"),
            "p3_count": sum(1 for t in tickets if t["final_priority"] == "P3"),
            "escalated_count": sum(1 for t in tickets if t["escalated_by_urgency"]),
            "review_needed_count": sum(1 for t in tickets if t["needs_human_review"]),
            "confidence_floor": round(floor, 4),
            "tickets": tickets[:200],
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 3),
        }
