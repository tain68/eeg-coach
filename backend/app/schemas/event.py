from pydantic import BaseModel
from typing import Any
from uuid import UUID

class EventIn(BaseModel):
    ts: int
    type: str
    data: dict[str, Any]

class EventsBatchIn(BaseModel):
    sessionId: UUID
    events: list[EventIn]
