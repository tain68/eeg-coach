from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID

from app.api.deps import get_db
from app.schemas.analysis import AnalysisRequestOut, AnalysisOut
from app.models.analysis import AnalysisResult
from app.services.analysis_pipeline import analyze_session

router = APIRouter(prefix="/analysis", tags=["analysis"])

@router.post("/session/{session_id}", response_model=AnalysisRequestOut)
def request_analysis(session_id: UUID):
    from app.api.routers.sessions import enqueue_analysis
    enqueue_analysis(str(session_id))
    return AnalysisRequestOut(sessionId=session_id, status="queued")

@router.get("/session/{session_id}", response_model=AnalysisOut)
def get_analysis(session_id: UUID, db: Session = Depends(get_db)):
    ar: AnalysisResult | None = db.query(AnalysisResult).filter(AnalysisResult.session_id == session_id).first()
    if not ar:
        return AnalysisOut(sessionId=session_id, status="none")
    return AnalysisOut(
        sessionId=session_id,
        status=ar.status,
        features=ar.features or {},
        summary=ar.summary or {},
        advice=ar.advice,
        adviceJson=ar.advice_json or {},
    )

@router.post("/session/{session_id}/sync", response_model=AnalysisOut)
def run_analysis_sync(session_id: UUID, db: Session = Depends(get_db)):
    ar = analyze_session(db, session_id, force=True)
    return AnalysisOut(
        sessionId=session_id,
        status=ar.status,
        features=ar.features or {},
        summary=ar.summary or {},
        advice=ar.advice,
        adviceJson=ar.advice_json or {},
    )
