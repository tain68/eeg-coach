from pydantic import BaseModel, Field
from uuid import UUID
from typing import Any

class AnalysisRequestOut(BaseModel):
    sessionId: UUID
    status: str

class AnalysisOut(BaseModel):
    sessionId: UUID
    status: str
    features: dict[str, Any] = Field(default_factory=dict)
    summary: dict[str, Any] = Field(default_factory=dict)
    advice: str | None = None
    adviceJson: dict[str, Any] = Field(default_factory=dict)
