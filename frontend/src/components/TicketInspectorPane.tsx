import { AlertTriangle, Clock, GitBranch, ShieldAlert, Sparkles, Terminal } from "lucide-react";
import type { TriagedTicket } from "../types/complaint";

interface Props {
  ticket: TriagedTicket | null;
}

const PRIO_PILL: Record<string, string> = {
  P1: "bg-rose-500/15 text-rose-300 ring-rose-500/40",
  P2: "bg-amber-500/15 text-amber-300 ring-amber-500/40",
  P3: "bg-cyan-500/15 text-cyan-300 ring-cyan-500/40",
};

export function TicketInspectorPane({ ticket }: Props) {
  if (!ticket) {
    return (
      <section className="flex min-h-[360px] flex-1 items-center justify-center border-t border-zinc-800 bg-zinc-950 p-6 text-xs text-zinc-500 xl:w-[420px] xl:flex-none xl:border-l xl:border-t-0">
        Select a ticket from the inbox to inspect ONNX 11-class probabilities &amp; SLA routing policy.
      </section>
    );
  }

  return (
    <section className="w-full space-y-5 border-t border-zinc-800 bg-zinc-950 p-5 xl:w-[430px] xl:shrink-0 xl:border-l xl:border-t-0 xl:overflow-y-auto">
      {/* Ticket Header */}
      <div className="space-y-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-zinc-400">{ticket.ticket_id}</span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ring-1 ${PRIO_PILL[ticket.final_priority]}`}>
            {ticket.final_priority} · {ticket.tier}
          </span>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5 text-sm leading-relaxed text-zinc-100">
          “{ticket.raw_text}”
        </div>

        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
            <div className="flex items-center gap-1 text-[10px] uppercase text-zinc-500">
              <GitBranch className="h-3 w-3 text-violet-400" /> Assigned Queue
            </div>
            <div className="mt-1 font-sans text-xs font-semibold text-zinc-100">{ticket.routing_queue}</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
            <div className="flex items-center gap-1 text-[10px] uppercase text-zinc-500">
              <Clock className="h-3 w-3 text-cyan-400" /> SLA Response Target
            </div>
            <div className="mt-1 text-base font-extrabold text-zinc-100">
              {ticket.sla_hours}h <span className="text-[10px] font-normal text-zinc-500">· {ticket.latency_ms} ms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Escalation / Review Banners */}
      {ticket.escalated_by_urgency && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <div className="font-bold text-rose-300">Urgency Policy Escalated ({ticket.base_priority} → {ticket.final_priority})</div>
            <div className="mt-0.5 text-[11px] text-rose-200/80">
              Triggered by: <span className="font-mono">{ticket.urgency_triggers.join(", ")}</span>
            </div>
          </div>
        </div>
      )}

      {ticket.needs_human_review && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <div className="font-bold text-amber-300">Below Auto-Route Confidence Floor</div>
            <div className="mt-0.5 text-[11px] text-amber-200/80">
              Model confidence ({(ticket.confidence * 100).toFixed(1)}%) requires human triage confirmation.
            </div>
          </div>
        </div>
      )}

      {/* Top-4 ONNX Class Probability Distribution */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" /> Top-4 ONNX Class Probabilities
          </span>
          <span className="font-mono text-zinc-500">11-class softmax</span>
        </div>
        <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
          {ticket.top_predictions.map((p, idx) => {
            const pct = Math.max(1, Math.round(p.probability * 100));
            return (
              <div key={p.category} className="space-y-1">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="flex items-center gap-2">
                    <span className={idx === 0 ? "font-bold text-zinc-100" : "text-zinc-400"}>{p.category}</span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] text-zinc-400">{p.base_priority}</span>
                  </span>
                  <span className={idx === 0 ? "font-bold text-violet-300" : "text-zinc-500"}>
                    {(p.probability * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full ${idx === 0 ? "bg-gradient-to-r from-violet-500 to-fuchsia-500" : "bg-zinc-600"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transparent Preprocessing & Policy Audit */}
      <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3.5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          <Terminal className="h-3.5 w-3.5 text-cyan-400" /> Normalized Input &amp; Policy Audit
        </div>
        <div className="rounded-lg bg-zinc-950 p-2.5 font-mono text-[11px] text-zinc-400 ring-1 ring-zinc-800/80">
          {ticket.normalized_text}
        </div>
        <p className="text-[11px] leading-relaxed text-zinc-500">
          Category <strong className="text-zinc-300">{ticket.predicted_category}</strong> predicted by ONNX MLP, then mapped deterministically via <code className="text-violet-300">priority_policy.json</code> + urgency keyword rules.
        </p>
      </div>
    </section>
  );
}
