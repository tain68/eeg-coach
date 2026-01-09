from pydantic import BaseModel, Field
from typing import Any, Literal
from uuid import UUID

class SessionStartIn(BaseModel):
    source: Literal["eeg", "no_device", "mixed"] = "no_device"
    sportType: str | None = None
    context: dict[str, Any] = Field(default_factory=dict)
    startTs: int | None = None

class SessionStartOut(BaseModel):
    id: UUID
    startTs: int

class SessionEndIn(BaseModel):
    endTs: int | None = None
    memo: str | None = None
