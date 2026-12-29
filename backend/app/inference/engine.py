import json
import re
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort

SLOT_RE = re.compile(r"\{\{.*?\}\}")
SPACE_RE = re.compile(r"\s+")

URGENCY_PATTERNS = [
    ("urgent", re.compile(r"\b(urgent|urgently|asap|immediately|right now|emergency)\b", re.I)),
    ("double_charge_fraud", re.compile(r"\b(fraud|scam|unauthorized|double charged|charged twice|stolen)\b", re.I)),
    ("account_lockout", re.compile(r"\b(locked out|hacked|compromised|suspended)\b", re.I)),
    ("legal_escalation", re.compile(r"\b(lawyer|attorney|lawsuit|chargeback|dispute)\b", re.I)),
]

PRIORITY_META = {
    "P1": {"tier": "URGENT", "sla_hours": 1},
    "P2": {"tier": "HIGH", "sla_hours": 4},
    "P3": {"tier": "STANDARD", "sla_hours": 24},
}


def normalize_text(text: str) -> str:
    s = str(text).strip().lower()
    s = SLOT_RE.sub(" slot_token ", s)
    s = SPACE_RE.sub(" ", s).strip()
    return s


def detect_urgency_triggers(raw_text: str) -> list[str]:
    found: list[str] = []
    for label, pat in URGENCY_PATTERNS:
        if pat.search(raw_text):
            found.append(label)
    return found


class ComplaintPriorityEngine:
    def __init__(self, models_dir: Path, default_confidence_floor: float = 0.60) -> None:
        self.models_dir = models_dir
        self.default_confidence_floor = default_confidence_floor
        self.ready = False
        self.champion_model = "mlp_pytorch"
        self.input_name = "tfidf_features"
        self.n_features = 4637
        self.classes: list[str] = []
        self.priority_policy: dict[str, dict[str, Any]] = {}
        self.vectorizer = None
        self.sample_complaints: list[dict[str, Any]] = []
        self.session: ort.InferenceSession | None = None

    def load(self) -> None:
        vec_path = self.models_dir / "tfidf_vectorizer.joblib"
        onnx_path = self.models_dir / "complaint_priority.onnx"
        policy_path = self.models_dir / "priority_policy.json"
        meta_path = self.models_dir / "model_metadata.json"
        samples_path = self.models_dir / "sample_complaints.json"

        bundle = joblib.load(vec_path)
        self.vectorizer = bundle["vectorizer"]
        self.classes = list(bundle["classes"])
        self.priority_policy = dict(bundle.get("priority_policy", {}))

        if policy_path.exists():
            self.priority_policy = json.loads(policy_path.read_text(encoding="utf-8"))

        if meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.champion_model = str(meta.get("champion_model", "mlp_pytorch"))
            self.n_features = int(meta.get("n_features", self.n_features))

        if samples_path.exists():
            self.sample_complaints = json.loads(samples_path.read_text(encoding="utf-8"))

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        inp_shape = self.session.get_inputs()[0].shape
        if len(inp_shape) >= 2 and isinstance(inp_shape[1], int):
            self.n_features = int(inp_shape[1])
        self.ready = True

    def triage_batch(
        self,
        texts: list[str],
        ticket_ids: list[str],
        confidence_floor: float | None = None,
        true_categories: list[str | None] | None = None,
        intents: list[str | None] | None = None,
    ) -> list[dict[str, Any]]:
        assert self.ready and self.session is not None and self.vectorizer is not None
        t0 = time.perf_counter()
        floor = self.default_confidence_floor if confidence_floor is None else float(confidence_floor)

        norm_texts = [normalize_text(t) for t in texts]
        X_dense = self.vectorizer.transform(norm_texts).toarray().astype(np.float32)

        outs = self.session.run(None, {self.input_name: X_dense})
        if len(outs) >= 2:
            probs = np.asarray(outs[1], dtype=np.float32)
        else:
            logits = np.asarray(outs[0], dtype=np.float32)
            e = np.exp(logits - logits.max(axis=1, keepdims=True))
            probs = e / e.sum(axis=1, keepdims=True)

        batch_ms = round((time.perf_counter() - t0) * 1000.0, 3)
        per_ms = round(batch_ms / max(len(texts), 1), 3)

        results: list[dict[str, Any]] = []
        for i, raw in enumerate(texts):
            p_row = probs[i]
            top_indices = np.argsort(p_row)[::-1][:4]
            best_idx = int(top_indices[0])
            pred_cat = self.classes[best_idx]
            conf = float(p_row[best_idx])

            pol = self.priority_policy.get(
                pred_cat,
                {"priority": "P3", "tier": "STANDARD", "sla_hours": 24, "queue": "General Support Triage"},
            )
            base_prio = str(pol["priority"])
            final_prio = base_prio
            triggers = detect_urgency_triggers(raw)
            escalated = False

            if triggers and base_prio != "P1":
                if "double_charge_fraud" in triggers or "legal_escalation" in triggers or base_prio == "P2":
                    final_prio = "P1"
                else:
                    final_prio = "P2"
                escalated = True

            meta_p = PRIORITY_META[final_prio]
            top_preds = [
                {
                    "category": self.classes[int(idx)],
                    "probability": round(float(p_row[int(idx)]), 6),
                    "base_priority": str(self.priority_policy.get(self.classes[int(idx)], {}).get("priority", "P3")),
                }
                for idx in top_indices
            ]

            results.append({
                "ticket_id": ticket_ids[i],
                "raw_text": raw,
                "normalized_text": norm_texts[i],
                "predicted_category": pred_cat,
                "confidence": round(conf, 6),
                "base_priority": base_prio,
                "final_priority": final_prio,
                "tier": meta_p["tier"],
                "sla_hours": int(meta_p["sla_hours"]),
                "routing_queue": str(pol["queue"]),
                "escalated_by_urgency": escalated,
                "urgency_triggers": triggers,
                "needs_human_review": bool(conf < floor),
                "top_predictions": top_preds,
                "true_category": true_categories[i] if true_categories else None,
                "intent": intents[i] if intents else None,
                "latency_ms": per_ms,
            })
        return results
