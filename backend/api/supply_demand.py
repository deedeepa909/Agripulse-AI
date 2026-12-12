from fastapi import APIRouter
from pydantic import BaseModel, Field

from services.imbalance_service import calculate_supply_demand_mismatch

router = APIRouter(prefix="/supply-demand", tags=["Supply-Demand Analysis"])


class SupplyDemandRequest(BaseModel):
    commodity: str
    market: str
    expected_arrivals: float = Field(..., ge=0)
    estimated_demand: float = Field(..., ge=0)
    opening_stock: float = Field(0.0, ge=0)
    target_closing_stock: float = Field(0.0, ge=0)
    is_user_assumption: bool = True


@router.post("/analyze")
def analyze_supply_demand(payload: SupplyDemandRequest):
    result = calculate_supply_demand_mismatch(
        expected_arrivals=payload.expected_arrivals,
        estimated_demand=payload.estimated_demand,
        opening_stock=payload.opening_stock,
        target_closing_stock=payload.target_closing_stock,
    )
    return {
        "commodity": payload.commodity,
        "market": payload.market,
        "is_user_assumption": payload.is_user_assumption,
        "assumption_note": (
            "Calculated from user-provided demand/stock assumptions and expected arrivals."
            if payload.is_user_assumption
            else "Calculated from provided supply-demand figures."
        ),
        **result,
    }
