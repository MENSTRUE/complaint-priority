# Frontend — ComplaintPriority Obsidian SLA Triage Console (React 18 + TypeScript + Tailwind CSS)

Antarmuka **Obsidian Dark 3-Pane SLA Triage Command Center** (`zinc-950`, aksen neon *violet/fuchsia*, kode warna SLA *rose/amber/cyan*) yang terhubung langsung ke FastAPI Backend (`http://127.0.0.1:8000`).

## Arsitektur 3-Pane
* **Pane 1 — CommandSidebar (`src/components/CommandSidebar.tsx`):** Status `ONNX LIVE`, metrik `Macro-F1 0.9984` & `0.135ms`, filter SLA (`All / P1 1h / P2 4h / P3 24h`), slider `Auto-Route Floor`, serta tombol *Upload Tickets CSV*, *Reset*, dan *Export*.
* **Pane 2 — Live Composer & Ticket Stream (`src/pages/HomePage.tsx`):** Form *Live Customer Complaint Triage* dengan 5 chip preset cepat (*Urgent Refund*, *Cancel Order*, *Account Locked*, *Delivery Delay*, *Contact Hours*) dan kartu tiket berbingkai warna SLA.
* **Pane 3 — TicketInspectorPane (`src/components/TicketInspectorPane.tsx`):** Detail *Assigned Queue*, *SLA Response Target*, banner *Urgency Policy Escalated* / *Human Review*, grafik **Top-4 ONNX Class Probabilities**, dan kotak *Normalized Input & Policy Audit*.

## Setup, Build & Run (PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
**Status Build Terverifikasi:** `tsc && vite build` lulus bersih dalam `3.71s`.
