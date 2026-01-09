from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.schemas.event import EventsBatchIn
from app.models.event import SessionEvent
from app.models.session import Session as Sess

router = APIRouter(prefix="/events", tags=["events"])

@router.post("/batch")
def upload_events(payload: EventsBatchIn, db: Session = Depends(get_db)):
    s: Sess | None = db.get(Sess, payload.sessionId)
    if not s:
        return {"ok": False, "error": "session not found"}

    rows = [SessionEvent(session_id=s.id, ts=e.ts, type=e.type, data=e.data) for e in payload.events]
    db.add_all(rows)
    db.commit()
    return {"ok": True, "count": len(rows)}
