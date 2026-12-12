from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from services.forecast_service import generate_price_forecast

router = APIRouter(prefix="/forecasting", tags=["Price Forecasting"])


@router.get("/predict")
def predict_price(
    commodity: str,
    market: str,
    horizon: int = Query(7, ge=3, le=7),
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    return generate_price_forecast(
        db=db,
        commodity=commodity,
        market=market,
        horizon=horizon,
        dataset_id=dataset_id,
    )
