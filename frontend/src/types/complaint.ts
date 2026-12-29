export interface ClassProbability {
  category: string;
  probability: number;
  base_priority: "P1" | "P2" | "P3";
}

export interface TriagedTicket {
  ticket_id: string;
  raw_text: string;
  normalized_text: string;
  predicted_category: string;
  confidence: number;
  base_priority: "P1" | "P2" | "P3";
  final_priority: "P1" | "P2" | "P3";
  tier: "URGENT" | "HIGH" | "STANDARD";
  sla_hours: number;
  routing_queue: string;
  escalated_by_urgency: boolean;
  urgency_triggers: string[];
  needs_human_review: boolean;
  top_predictions: ClassProbability[];
  true_category?: string | null;
  intent?: string | null;
  latency_ms: number;
}

export interface TriageInboxResponse {
  total_tickets: number;
  p1_count: number;
  p2_count: number;
  p3_count: number;
  escalated_count: number;
  review_needed_count: number;
  confidence_floor: number;
  tickets: TriagedTicket[];
  latency_ms: number;
}

export interface HealthResponse {
  status: string;
  onnx_ready: boolean;
  champion_model: string;
  input_name: string;
  n_features: number;
  n_classes: number;
  confidence_floor: number;
}

export interface MetricsPayload {
  test_metrics?: {
    test_metrics?: { macro_f1?: number; accuracy?: number };
  };
  onnx_validation?: {
    median_ms_cpu?: number;
  };
}
