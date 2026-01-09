from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.services.analysis_pipeline import analyze_session
from app.models.analysis import AnalysisResult

def job_analyze_session(session_id: str):
    db: Session = SessionLocal()
    try:
        analyze_session(db, session_id, force=True)
    except Exception as e:
        ar = db.query(AnalysisResult).filter(AnalysisResult.session_id == session_id).first()
        if ar:
            ar.status = "failed"
            ar.error = str(e)
            db.commit()
        raise
    finally:
        db.close()
