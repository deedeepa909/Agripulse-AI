from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Float,
    Date,
    DateTime,
    ForeignKey,
    Boolean,
    Index
)
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from sqlalchemy.sql import func

from config import DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    commodity = Column(String, nullable=True)
    record_count = Column(Integer, default=0)
    status = Column(String, default="uploaded")
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())

    prices = relationship(
        "MarketPrice",
        back_populates="dataset",
        cascade="all, delete-orphan"
    )


class MarketPrice(Base):
    __tablename__ = "market_prices"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(
        Integer,
        ForeignKey("datasets.id"),
        nullable=False
    )

    date = Column(Date, nullable=False, index=True)
    commodity = Column(String, nullable=False, index=True)
    market = Column(String, nullable=False, index=True)

    modal_price = Column(Float, nullable=False)
    arrival_quantity = Column(Float, nullable=False)

    is_actual = Column(Boolean, default=True)

    dataset = relationship("Dataset", back_populates="prices")


Index(
    "idx_commodity_market_date",
    MarketPrice.commodity,
    MarketPrice.market,
    MarketPrice.date
)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
