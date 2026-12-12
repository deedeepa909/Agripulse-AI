def calculate_supply_demand_mismatch(
    expected_arrivals: float,
    estimated_demand: float,
    opening_stock: float,
    target_closing_stock: float,
):
    available_supply = expected_arrivals + opening_stock
    net_market_requirement = estimated_demand + target_closing_stock
    mismatch = available_supply - net_market_requirement

    if net_market_requirement == 0:
        mismatch_percentage = 0.0
    else:
        mismatch_percentage = (mismatch / net_market_requirement) * 100.0

    # Classification: Positive (>5%) -> Surplus, Negative (<-5%) -> Shortage, Near-zero -> Balanced
    if mismatch_percentage > 5.0:
        classification = "Surplus"
    elif mismatch_percentage < -5.0:
        classification = "Shortage"
    else:
        classification = "Balanced"

    return {
        "available_supply": round(available_supply, 2),
        "net_market_requirement": round(net_market_requirement, 2),
        "mismatch": round(mismatch, 2),
        "mismatch_percentage": round(mismatch_percentage, 2),
        "classification": classification,
    }
