from fastapi import FastAPI
from app.api.routers import sessions, events, samples, analysis

app = FastAPI(title="EEG Coach API", version="0.1.0")

app.include_router(sessions.router)
app.include_router(events.router)
app.include_router(samples.router)
app.include_router(analysis.router)

@app.get("/health")
def health():
    return {"ok": True}
