# Deployment Guide & Readiness Checklist

* **Configuration:** Copy `.env.example` to `.env` to set `HOST`, `PORT`, `CORS_ORIGINS`, `CONFIDENCE_FLOOR=0.60`, and `VITE_API_BASE_URL`.
* **Production Readiness (Planned):** Add HTTPS reverse proxy, API/SSO authentication, Zendesk/Slack webhooks, and escalation audit logs.
