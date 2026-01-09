from pydantic import BaseModel, Field
from typing import Any
from uuid import UUID

class SampleIn(BaseModel):
    ts: int
    focus: float | None = None
    calm: float | None = None
    fatigue: float | None = None
    volatility: float | None = None
    quality: float | None = None
    context: dict[str, Any] = Field(default_factory=dict)

class SamplesBatchIn(BaseModel):
    sessionId: UUID
    samples: list[SampleIn]
