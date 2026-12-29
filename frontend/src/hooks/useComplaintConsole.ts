import { useEffect, useState } from "react";
import { fetchHealth, fetchMetrics, fetchSampleInbox, triageTextApi, uploadComplaintsCsvApi } from "../services/api";
import type { HealthResponse, MetricsPayload, TriageInboxResponse, TriagedTicket } from "../types/complaint";

export function useComplaintConsole() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [inbox, setInbox] = useState<TriageInboxResponse | null>(null);
  const [selected, setSelected] = useState<TriagedTicket | null>(null);
  const [filterPrio, setFilterPrio] = useState<"ALL" | "P1" | "P2" | "P3">("ALL");
  const [confidenceFloor, setConfidenceFloor] = useState(0.60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
        return fetchSampleInbox(0.60);
      })
      .then((data) => {
        setInbox(data);
        if (data.tickets.length > 0) setSelected(data.tickets[0]);
      })
      .catch(() => setHealth(null));
  }, []);

  async function reloadSamples(floor: number) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSampleInbox(floor);
      setInbox(data);
      if (data.tickets.length > 0) setSelected(data.tickets[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load sample complaints");
    } finally {
      setLoading(false);
    }
  }

  async function submitLiveComplaint(text: string) {
    const clean = text.trim();
    if (clean.length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const ticket = await triageTextApi(clean, confidenceFloor);
      setSelected(ticket);
      setFilterPrio("ALL");
      setInbox((prev) => {
        const existing = prev?.tickets ?? [];
        const nextList = [ticket, ...existing];
        return {
          total_tickets: nextList.length,
          p1_count: nextList.filter((t) => t.final_priority === "P1").length,
          p2_count: nextList.filter((t) => t.final_priority === "P2").length,
          p3_count: nextList.filter((t) => t.final_priority === "P3").length,
          escalated_count: nextList.filter((t) => t.escalated_by_urgency).length,
          review_needed_count: nextList.filter((t) => t.needs_human_review).length,
          confidence_floor: confidenceFloor,
          tickets: nextList,
          latency_ms: ticket.latency_ms,
        };
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Live triage failed");
    } finally {
      setLoading(false);
    }
  }

  async function uploadCsv(file: File) {
    setLoading(true);
    setError(null);
    try {
      const data = await uploadComplaintsCsvApi(file, confidenceFloor);
      setInbox(data);
      setFilterPrio("ALL");
      if (data.tickets.length > 0) setSelected(data.tickets[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "CSV upload failed");
    } finally {
      setLoading(false);
    }
  }

  const visibleTickets = (inbox?.tickets ?? []).filter((t) =>
    filterPrio === "ALL" ? true : t.final_priority === filterPrio
  );

  return {
    health,
    metrics,
    inbox,
    visibleTickets,
    selected,
    setSelected,
    filterPrio,
    setFilterPrio,
    confidenceFloor,
    setConfidenceFloor,
    loading,
    error,
    reloadSamples,
    submitLiveComplaint,
    uploadCsv,
  };
}
