import type { HealthResponse, MetricsPayload, TriageInboxResponse, TriagedTicket } from "../types/complaint";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health failed (${res.status})`);
  return res.json();
}

export async function fetchMetrics(): Promise<MetricsPayload> {
  const res = await fetch(`${API_BASE}/api/v1/metrics`);
  if (!res.ok) throw new Error(`Metrics failed (${res.status})`);
  return res.json();
}

export async function fetchSampleInbox(confidenceFloor: number): Promise<TriageInboxResponse> {
  const res = await fetch(`${API_BASE}/api/v1/samples?confidence_floor=${confidenceFloor}`);
  if (!res.ok) throw new Error(`Samples failed (${res.status})`);
  return res.json();
}

export async function triageTextApi(text: string, confidenceFloor: number): Promise<TriagedTicket> {
  const res = await fetch(`${API_BASE}/api/v1/triage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, confidence_floor: confidenceFloor }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Triage failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function uploadComplaintsCsvApi(file: File, confidenceFloor: number): Promise<TriageInboxResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("confidence_floor", String(confidenceFloor));
  const res = await fetch(`${API_BASE}/api/v1/batch-csv`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "CSV upload failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
