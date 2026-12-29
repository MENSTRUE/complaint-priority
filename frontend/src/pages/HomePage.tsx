import { useState } from "react";
import { AlertCircle, Send, Sparkles, Zap } from "lucide-react";
import { CommandSidebar } from "../components/CommandSidebar";
import { TicketInspectorPane } from "../components/TicketInspectorPane";
import { useComplaintConsole } from "../hooks/useComplaintConsole";

const PRESETS = [
  { label: "Urgent Refund", text: "I was double charged on my card and urgently need a full refund immediately!" },
  { label: "Cancel Order", text: "Please cancel my recent order right away before it ships out." },
  { label: "Account Locked", text: "I cannot access my user account and my password reset link is broken." },
  { label: "Delivery Delay", text: "Where is my package? It has been stuck in transit for five days." },
  { label: "Contact Hours", text: "What are your customer support phone numbers and working hours?" },
];

const PRIO_BORDER: Record<string, string> = {
  P1: "border-l-rose-500",
  P2: "border-l-amber-400",
  P3: "border-l-cyan-400",
};

const PRIO_TAG: Record<string, string> = {
  P1: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  P2: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  P3: "bg-cyan-500/15 text-cyan-300 ring-cyan-500/30",
};

export function HomePage() {
  const {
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
  } = useComplaintConsole();

  const [draft, setDraft] = useState("");

  function handleExportCsv() {
    if (!inbox) return;
    const header = "ticket_id,final_priority,tier,sla_hours,predicted_category,confidence,routing_queue,escalated_by_urgency";
    const rows = inbox.tickets.map(
      (t) => `"${t.ticket_id}",${t.final_priority},${t.tier},${t.sla_hours},${t.predicted_category},${t.confidence},"${t.routing_queue}",${t.escalated_by_urgency}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "triaged_complaints_sla_day80.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    await submitLiveComplaint(draft);
    setDraft("");
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Pane 1: Obsidian Command Sidebar */}
      <CommandSidebar
        health={health}
        metrics={metrics}
        inbox={inbox}
        filterPrio={filterPrio}
        setFilterPrio={setFilterPrio}
        confidenceFloor={confidenceFloor}
        setConfidenceFloor={setConfidenceFloor}
        loading={loading}
        onReload={reloadSamples}
        onUploadCsv={uploadCsv}
        onExportCsv={handleExportCsv}
      />

      {/* Pane 2: Live Composer + Prioritized Ticket Stream */}
      <main className="flex flex-1 flex-col overflow-hidden bg-zinc-900/35">
        {/* Live Complaint Triage Composer */}
        <div className="border-b border-zinc-800 bg-zinc-950/80 p-4">
          {error && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-200">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" /> Live Customer Complaint Triage
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setDraft(p.text)}
                    className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-400 transition hover:border-violet-500/40 hover:text-violet-300"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Paste a customer complaint (e.g., 'I was charged twice and need an urgent refund')..."
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
              <button
                type="submit"
                disabled={loading || draft.trim().length < 3}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-950/50 transition hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" /> Triage
              </button>
            </div>
          </form>
        </div>

        {/* Stream Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-2.5 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-zinc-400">
            Routed Support Queue ({visibleTickets.length})
          </span>
          <span className="font-mono text-zinc-500">
            Batch latency: <strong className="text-zinc-300">{inbox?.latency_ms ?? 0} ms</strong>
          </span>
        </div>

        {/* Scrollable Ticket Cards */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {visibleTickets.map((t) => {
            const active = selected?.ticket_id === t.ticket_id;
            return (
              <div
                key={t.ticket_id}
                onClick={() => setSelected(t)}
                className={`cursor-pointer rounded-xl border border-l-4 p-3.5 transition ${PRIO_BORDER[t.final_priority]} ${
                  active
                    ? "border-zinc-700 bg-zinc-900 shadow-lg shadow-black/40 ring-1 ring-violet-500/30"
                    : "border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900/80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className={`rounded-md px-1.5 py-0.5 font-bold ring-1 ${PRIO_TAG[t.final_priority]}`}>
                      {t.final_priority}
                    </span>
                    <span className="font-bold text-zinc-200">{t.predicted_category}</span>
                    <span className="text-zinc-500">·</span>
                    <span className="text-zinc-400">{t.ticket_id}</span>
                    {t.escalated_by_urgency && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                        <Zap className="h-2.5 w-2.5" /> ESCALATED
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-violet-300 font-semibold">{(t.confidence * 100).toFixed(1)}%</span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                      {t.sla_hours}h SLA
                    </span>
                  </div>
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300">{t.raw_text}</p>

                <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500">
                  <span>Queue: <strong className="text-zinc-400">{t.routing_queue}</strong></span>
                  <span className="font-mono">{t.latency_ms} ms</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Pane 3: Explainability & Policy Inspector */}
      <TicketInspectorPane ticket={selected} />
    </div>
  );
}
