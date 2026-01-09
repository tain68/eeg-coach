import time
import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID

from app.api.deps import get_db
from app.models.session import Session as Sess
from app.schemas.session import SessionStartIn, SessionStartOut, SessionEndIn

router = APIRouter(prefix="/sessions", tags=["sessions"])

@router.post("/start", response_model=SessionStartOut)
def start_session(payload: SessionStartIn, db: Session = Depends(get_db)):
    start_ts = payload.startTs or int(time.time() * 1000)
    s = Sess(
        user_id=_demo_user_id(),
        source=payload.source,
        sport_type=payload.sportType,
        context=payload.context,
        start_ts=start_ts,
    )
    db.add(s)
    db.commit()
    db.refresh(s)
    return SessionStartOut(id=s.id, startTs=start_ts)

@router.post("/end")
def end_session(session_id: UUID, payload: SessionEndIn, db: Session = Depends(get_db)):
    s: Sess | None = db.get(Sess, session_id)
    if not s:
        return {"ok": False, "error": "session not found"}
    s.end_ts = payload.endTs or int(time.time() * 1000)
    if payload.memo:
        s.context = {**(s.context or {}), "memo": payload.memo}
    db.commit()

    enqueue_analysis(session_id=str(session_id))
    return {"ok": True, "sessionId": str(session_id), "endTs": s.end_ts}

def _demo_user_id():
    return uuid.UUID("00000000-0000-0000-0000-000000000001")

def enqueue_analysis(session_id: str):
    from redis import Redis
    from rq import Queue
    from app.core.config import settings
    from app.workers.jobs import job_analyze_session

    q = Queue("default", connection=Redis.from_url(settings.REDIS_URL))
    q.enqueue(job_analyze_session, session_id)
