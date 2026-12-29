from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import complaint, health
from app.core.config import settings
from app.inference.engine import ComplaintPriorityEngine
from app.services.complaint_service import ComplaintService


@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = ComplaintPriorityEngine(
        models_dir=settings.models_path,
        default_confidence_floor=settings.confidence_floor,
    )
    engine.load()
    app.state.service = ComplaintService(engine=engine, reports_dir=settings.reports_path)
    yield


app = FastAPI(
    title="ComplaintPriority API",
    description="Day 80/100 — Customer Complaint Routing & SLA Priority Engine (ONNX CPU)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(complaint.router)
