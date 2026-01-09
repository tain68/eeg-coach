import uuid
from sqlalchemy import BigInteger, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

class SessionEvent(Base):
    __tablename__ = "session_events"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    session_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    ts: Mapped[int] = mapped_column(BigInteger, index=True)
    type: Mapped[str] = mapped_column(Text, index=True)
    data: Mapped[dict] = mapped_column(JSONB, nullable=False)

    session = relationship("Session", back_populates="events")
