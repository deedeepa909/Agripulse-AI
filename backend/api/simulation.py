from fastapi import APIRouter
from pydantic import BaseModel, Field

from services.simulation_service import run_what_if_scenarios

router = APIRouter(prefix="/simulation", tags=["What-If Simulation"])


class WhatIfRequest(BaseModel):
    commodity: str
    market: str
    original_arrivals: float = Field(..., ge=0)
    original_demand: float = Field(..., ge=0)
    opening_stock: float = Field(0.0, ge=0)
    target_closing_stock: float = Field(0.0, ge=0)


@router.post("/what-if")
def what_if_simulation(payload: WhatIfRequest):
    result = run_what_if_scenarios(
        original_arrivals=payload.original_arrivals,
        original_demand=payload.original_demand,
        opening_stock=payload.opening_stock,
        target_closing_stock=payload.target_closing_stock,
    )
    return {
        "commodity": payload.commodity,
        "market": payload.market,
        **result,
    }
