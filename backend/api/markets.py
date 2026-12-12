from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from services.preprocessing_service import (
    get_market_summary,
    get_price_history,
    get_available_commodities,
    get_available_markets,
    get_platform_overview,
    get_detailed_market_analysis,
)

router = APIRouter(prefix="/markets", tags=["Market Analysis"])


@router.get("/overview")
def market_overview(
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    return get_platform_overview(db, dataset_id)


@router.get("/commodities")
def commodities(
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    return {
        "commodities": get_available_commodities(db, dataset_id)
    }


@router.get("/locations")
def markets(
    commodity: Optional[str] = None,
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    return {
        "markets": get_available_markets(db, commodity, dataset_id)
    }


@router.get("/summary")
def market_summary(
    commodity: str,
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    results = get_market_summary(db, commodity, dataset_id)

    if not results:
        raise HTTPException(
            status_code=404,
            detail="No market records found for this commodity"
        )

    return {
        "commodity": commodity,
        "market_count": len(results),
        "market_analysis": results
    }


@router.get("/history")
def price_history(
    commodity: str,
    market: str,
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    results = get_price_history(db, commodity, market, dataset_id)

    if not results:
        raise HTTPException(
            status_code=404,
            detail="No historical records found"
        )

    return {
        "commodity": commodity,
        "market": market,
        "total_records": len(results),
        "history": results
    }


@router.get("/analysis")
def detailed_analysis(
    commodity: str,
    market: str,
    dataset_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    result = get_detailed_market_analysis(db, commodity, market, dataset_id)
    if not result:
        raise HTTPException(
            status_code=404,
            detail="No records found for detailed market analysis",
        )
    return result
