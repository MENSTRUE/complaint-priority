from fastapi import APIRouter, File, Form, HTTPException, Query, Request, UploadFile
from app.schemas.complaint import TriageInboxResponse, TriageRequest, TriagedTicket

router = APIRouter(prefix="/api/v1", tags=["complaint-priority"])


@router.get("/samples", response_model=TriageInboxResponse)
def get_sample_inbox(
    request: Request,
    confidence_floor: float | None = Query(default=None, ge=0.10, le=0.99),
):
    try:
        return request.app.state.service.get_sample_inbox(confidence_floor=confidence_floor)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/triage", response_model=TriagedTicket)
def triage_single_complaint(payload: TriageRequest, request: Request):
    try:
        return request.app.state.service.triage_single(
            text=payload.text,
            ticket_id=payload.ticket_id,
            confidence_floor=payload.confidence_floor,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/batch-csv", response_model=TriageInboxResponse)
async def batch_triage_csv(
    request: Request,
    file: UploadFile = File(...),
    confidence_floor: float | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV exceeds 5 MB limit.")
    try:
        return request.app.state.service.triage_csv(raw, confidence_floor=confidence_floor)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
