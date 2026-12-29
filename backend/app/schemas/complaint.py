from typing import Literal, Optional
from pydantic import BaseModel, Field


class TriageRequest(BaseModel):
    ticket_id: Optional[str] = Field(default=None, max_length=64)
    text: str = Field(..., min_length=3, max_length=4000)
    confidence_floor: Optional[float] = Field(default=None, ge=0.10, le=0.99)


class ClassProbability(BaseModel):
    category: str
    probability: float
    base_priority: Literal["P1", "P2", "P3"]


class TriagedTicket(BaseModel):
    ticket_id: str
    raw_text: str
    normalized_text: str
    predicted_category: str
    confidence: float
    base_priority: Literal["P1", "P2", "P3"]
    final_priority: Literal["P1", "P2", "P3"]
    tier: Literal["URGENT", "HIGH", "STANDARD"]
    sla_hours: int
    routing_queue: str
    escalated_by_urgency: bool
    urgency_triggers: list[str]
    needs_human_review: bool
    top_predictions: list[ClassProbability]
    true_category: Optional[str] = None
    intent: Optional[str] = None
    latency_ms: float


class TriageInboxResponse(BaseModel):
    total_tickets: int
    p1_count: int
    p2_count: int
    p3_count: int
    escalated_count: int
    review_needed_count: int
    confidence_floor: float
    tickets: list[TriagedTicket]
    latency_ms: float


class HealthResponse(BaseModel):
    status: str
    onnx_ready: bool
    champion_model: str
    input_name: str
    n_features: int
    n_classes: int
    confidence_floor: float
