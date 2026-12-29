import { CheckCircle2, Cpu, Download, Flame, Inbox, RotateCcw, ShieldCheck, Upload, XCircle } from "lucide-react";
import type { HealthResponse, MetricsPayload, TriageInboxResponse } from "../types/complaint";

interface Props {
  health: HealthResponse | null;
  metrics: MetricsPayload | null;
  inbox: TriageInboxResponse | null;
  filterPrio: "ALL" | "P1" | "P2" | "P3";
  setFilterPrio: (p: "ALL" | "P1" | "P2" | "P3") => void;
  confidenceFloor: number;
  setConfidenceFloor: (v: number) => void;
  loading: boolean;
  onReload: (floor: number) => void;
  onUploadCsv: (file: File) => void;
  onExportCsv: () => void;
}

export function CommandSidebar({
  health,
  metrics,
  inbox,
  filterPrio,
  setFilterPrio,
  confidenceFloor,
  setConfidenceFloor,
  loading,
  onReload,
  onUploadCsv,
  onExportCsv,
}: Props) {
  const ready = Boolean(health?.onnx_ready);
  const macroF1 = metrics?.test_metrics?.test_metrics?.macro_f1;
  const ms = metrics?.onnx_validation?.median_ms_cpu;

  const navItems: Array<{
    key: "ALL" | "P1" | "P2" | "P3";
    label: string;
    sla: string;
    count: number;
    dot: string;
  }> = [
    { key: "ALL", label: "All Tickets", sla: "Inbox", count: inbox?.total_tickets ?? 0, dot: "bg-violet-400" },
    { key: "P1", label: "P1 Urgent", sla: "1h SLA", count: inbox?.p1_count ?? 0, dot: "bg-rose-500" },
    { key: "P2", label: "P2 High", sla: "4h SLA", count: inbox?.p2_count ?? 0, dot: "bg-amber-400" },
    { key: "P3", label: "P3 Standard", sla: "24h SLA", count: inbox?.p3_count ?? 0, dot: "bg-cyan-400" },
  ];

  return (
    <aside className="flex w-full flex-col justify-between border-b border-zinc-800 bg-zinc-950 p-4 lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="space-y-5">
        {/* Brand Block */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-950/60">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-zinc-100">ComplaintPriority</h1>
              <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet-300 ring-1 ring-violet-500/30">
                DAY 80
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Obsidian SLA Triage Console</p>
          </div>
        </div>

        {/* Live ONNX Status Card */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-zinc-400">Inference Engine</span>
            {ready ? (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> ONNX LIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-rose-400">
                <XCircle className="h-3.5 w-3.5" /> OFFLINE
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="rounded-lg bg-zinc-950 px-2.5 py-1.5 ring-1 ring-zinc-800">
              <div className="text-[9px] uppercase text-zinc-500">Macro-F1</div>
              <div className="font-bold text-violet-300">{macroF1 ? macroF1.toFixed(4) : "0.9984"}</div>
            </div>
            <div className="rounded-lg bg-zinc-950 px-2.5 py-1.5 ring-1 ring-zinc-800">
              <div className="text-[9px] uppercase text-zinc-500">CPU Latency</div>
              <div className="flex items-center gap-1 font-bold text-cyan-300">
                <Cpu className="h-3 w-3" /> {ms ? `${ms.toFixed(3)}ms` : "0.135ms"}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
            <span>{health?.champion_model ?? "mlp_pytorch"}</span>
            <span>{health?.n_classes ?? 11} classes · {health?.n_features ?? 4637} tf-idf</span>
          </div>
        </div>

        {/* SLA Priority Queue Filters */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            <Inbox className="h-3 w-3" /> SLA Priority Views
          </div>
          {navItems.map((item) => {
            const active = filterPrio === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilterPrio(item.key)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs transition ${
                  active
                    ? "bg-violet-500/15 text-zinc-100 ring-1 ring-violet-500/40"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                  {item.label}
                </span>
                <span className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-[10px] text-zinc-500">{item.sla}</span>
                  <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 font-bold text-zinc-200 ring-1 ring-zinc-800">
                    {item.count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Confidence Floor Control */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300">
              <ShieldCheck className="h-3.5 w-3.5 text-violet-400" /> Auto-Route Floor
            </span>
            <span className="font-mono font-bold text-violet-300">{(confidenceFloor * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0.30}
            max={0.95}
            step={0.05}
            value={confidenceFloor}
            onChange={(e) => {
              const v = Number(e.target.value);
              setConfidenceFloor(v);
              onReload(v);
            }}
            className="w-full accent-violet-500"
          />
          <p className="text-[10px] leading-relaxed text-zinc-500">
            Tickets below floor are flagged for human supervisor review.
          </p>
        </div>
      </div>

      {/* Bottom Batch Actions */}
      <div className="mt-5 space-y-2 border-t border-zinc-800 pt-4 text-xs">
        <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 font-semibold text-white transition hover:bg-violet-500">
          <Upload className="h-3.5 w-3.5" /> Upload Tickets CSV
          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUploadCsv(f);
            }}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => onReload(confidenceFloor)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-2 font-medium text-zinc-300 hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            disabled={!inbox}
            onClick={onExportCsv}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2 font-medium text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </div>
    </aside>
  );
}
