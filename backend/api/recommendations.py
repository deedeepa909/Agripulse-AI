from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.revenue_service import recommend_best_market

router = APIRouter(prefix="/recommendations", tags=["Market Recommendations"])


class MarketOptionInput(BaseModel):
    market: str
    selling_price: float = Field(..., gt=0)
    distance_km: float = Field(..., ge=0)
    transport_cost_per_tonne_km: float = Field(..., ge=0)


class BestMarketRequest(BaseModel):
    commodity: str
    quantity_quintals: float = Field(..., gt=0)
    origin_market: str
    markets: List[MarketOptionInput]


@router.post("/best-market")
def best_market_recommendation(payload: BestMarketRequest):
    if not payload.markets:
        raise HTTPException(
            status_code=400,
            detail="At least one destination market option is required",
        )

    result = recommend_best_market(
        commodity=payload.commodity,
        quantity_quintals=payload.quantity_quintals,
        origin_market=payload.origin_market,
        markets=[m.model_dump() for m in payload.markets],
    )
    return {
        "data_note": (
            "Selling prices from imported dataset; distances and transport rates are "
            "user-provided inputs/assumptions."
        ),
        **result,
    }
