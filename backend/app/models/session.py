import uuid
from datetime import datetime
from sqlalchemy import BigInteger, DateTime, func, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), index=True, nullable=False)

    source: Mapped[str] = mapped_column(Text, nullable=False)  # "eeg" | "no_device" | "mixed"
    sport_type: Mapped[str | None] = mapped_column(Text, nullable=True)
    context: Mapped[dict] = mapped_column(JSONB, default=dict)

    start_ts: Mapped[int] = mapped_column(BigInteger, nullable=False)
    end_ts: Mapped[int | None] = mapped_column(BigInteger, nullable=True)

    aggregates: Mapped[dict] = mapped_column(JSONB, default=dict)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    events = relationship("SessionEvent", back_populates="session", cascade="all, delete-orphan")
    samples = relationship("EegSample", back_populates="session", cascade="all, delete-orphan")
    analysis = relationship("AnalysisResult", back_populates="session", cascade="all, delete-orphan", uselist=False)
