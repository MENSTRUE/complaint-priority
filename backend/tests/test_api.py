from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["onnx_ready"] is True
        assert data["n_classes"] == 11
        assert data["n_features"] > 1000


def test_metrics_and_sample_inbox():
    with TestClient(app) as client:
        m = client.get("/api/v1/metrics")
        assert m.status_code == 200
        assert "test_metrics" in m.json()

        s = client.get("/api/v1/samples")
        assert s.status_code == 200
        data = s.json()
        assert data["total_tickets"] >= 6
        rank = {"P1": 0, "P2": 1, "P3": 2}
        assert rank[data["tickets"][0]["final_priority"]] <= rank[data["tickets"][-1]["final_priority"]]


def test_triage_payment_refund_p1():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/triage",
            json={
                "ticket_id": "TKT-PAY-01",
                "text": "I want to request a refund for my order because my payment failed twice.",
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["predicted_category"] in ("REFUND", "PAYMENT")
        assert data["final_priority"] == "P1"
        assert len(data["top_predictions"]) == 4


def test_urgency_escalation_rule():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/triage",
            json={
                "ticket_id": "TKT-ESC-01",
                "text": "URGENT! How can I contact customer service immediately about unauthorized fraud?",
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["final_priority"] == "P1"
        assert len(data["urgency_triggers"]) >= 1


def test_batch_csv_triage():
    csv_body = (
        "ticket_id,text\n"
        "T-GEN,How can I contact customer support hours?\n"
        "T-REF,I need to get my money back and request a refund for my order\n"
    )
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/batch-csv",
            files={"file": ("complaints.csv", csv_body.encode("utf-8"), "text/csv")},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total_tickets"] == 2
        assert data["tickets"][0]["ticket_id"] == "T-REF"
        assert data["tickets"][0]["final_priority"] == "P1"
