import uuid
from sqlalchemy import BigInteger, Float, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

class EegSample(Base):
    __tablename__ = "eeg_samples"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    session_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    ts: Mapped[int] = mapped_column(BigInteger, index=True)

    focus: Mapped[float | None] = mapped_column(Float, nullable=True)
    calm: Mapped[float | None] = mapped_column(Float, nullable=True)
    fatigue: Mapped[float | None] = mapped_column(Float, nullable=True)
    volatility: Mapped[float | None] = mapped_column(Float, nullable=True)
    quality: Mapped[float | None] = mapped_column(Float, nullable=True)

    context: Mapped[dict] = mapped_column(JSONB, default=dict)

    session = relationship("Session", back_populates="samples")
