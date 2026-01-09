from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.schemas.sample import SamplesBatchIn
from app.models.sample import EegSample
from app.models.session import Session as Sess

router = APIRouter(prefix="/samples", tags=["samples"])

@router.post("/batch")
def upload_samples(payload: SamplesBatchIn, db: Session = Depends(get_db)):
    s: Sess | None = db.get(Sess, payload.sessionId)
    if not s:
        return {"ok": False, "error": "session not found"}

    rows = []
    for x in payload.samples:
        rows.append(EegSample(
            session_id=s.id, ts=x.ts,
            focus=x.focus, calm=x.calm, fatigue=x.fatigue,
            volatility=x.volatility, quality=x.quality,
            context=x.context
        ))
    db.add_all(rows)
    db.commit()
    return {"ok": True, "count": len(rows)}
