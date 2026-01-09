from sqlalchemy.orm import Session
from app.models.session import Session as Sess
from app.models.analysis import AnalysisResult
from app.services.proxy_indexes import compute_proxy_indexes
from app.services.advice_rules import one_line_coach
from app.services.advice_templates_golf import golf_cards

def compute_features_from_eeg(samples: list[dict]) -> dict:
    keys = ["focus", "calm", "fatigue", "volatility", "quality"]
    acc = {k: [] for k in keys}
    for s in samples:
        for k in keys:
            v = s.get(k)
            if v is not None:
                acc[k].append(float(v))
    out = {}
    for k, arr in acc.items():
        out[k] = (sum(arr) / len(arr)) if arr else None
    return {k: (out[k] if out[k] is not None else 0.5) for k in keys}

def build_summary(features: dict, source_used: str) -> dict:
    return {
        "sourceUsed": source_used,
        "highlights": {
            "focus": features.get("focus"),
            "calm": features.get("calm"),
            "fatigue": features.get("fatigue"),
            "volatility": features.get("volatility"),
        }
    }

def analyze_session(db: Session, session_id, force: bool = False) -> AnalysisResult:
    session: Sess | None = db.get(Sess, session_id)
    if not session:
        raise ValueError("session not found")

    ar: AnalysisResult | None = session.analysis
    if ar and ar.status == "done" and not force:
        return ar

    if not ar:
        ar = AnalysisResult(session_id=session.id, status="running")
        db.add(ar)
        db.flush()
    else:
        ar.status = "running"
        ar.error = None

    events = [{"ts": e.ts, "type": e.type, "data": e.data} for e in session.events]
    samples = [{
        "ts": s.ts, "focus": s.focus, "calm": s.calm, "fatigue": s.fatigue,
        "volatility": s.volatility, "quality": s.quality
    } for s in session.samples]

    if len(samples) >= 30:
        features = compute_features_from_eeg(samples)
        source_used = "eeg"
    else:
        features = compute_proxy_indexes(events)
        source_used = "proxy"

    summary = build_summary(features, source_used=source_used)
    advice = one_line_coach(features)

    cards = []
    if (session.sport_type or "").lower() == "golf":
        cards = golf_cards(features)

    ar.status = "done"
    ar.source_used = source_used
    ar.features = features
    ar.summary = summary
    ar.advice = advice
    ar.advice_json = {"cards": cards, "safety": "의료 목적이 아닌 자기관리용 조언입니다."}

    db.commit()
    db.refresh(ar)
    return ar
