from services.imbalance_service import calculate_supply_demand_mismatch


def run_what_if_scenarios(
    original_arrivals: float,
    original_demand: float,
    opening_stock: float,
    target_closing_stock: float,
):
    baseline = calculate_supply_demand_mismatch(
        expected_arrivals=original_arrivals,
        estimated_demand=original_demand,
        opening_stock=opening_stock,
        target_closing_stock=target_closing_stock,
    )

    scenario_defs = [
        {
            "id": "scenario_a",
            "name": "Scenario A: Arrivals +30%",
            "description": "Expected market arrivals increase by 30% while demand remains constant.",
            "sim_arrivals": original_arrivals * 1.30,
            "sim_demand": original_demand,
        },
        {
            "id": "scenario_b",
            "name": "Scenario B: Demand +20%",
            "description": "Estimated market demand increases by 20% while arrivals remain constant.",
            "sim_arrivals": original_arrivals,
            "sim_demand": original_demand * 1.20,
        },
        {
            "id": "scenario_c",
            "name": "Scenario C: Arrivals +30% & Demand +20%",
            "description": "Both arrivals (+30%) and demand (+20%) increase simultaneously.",
            "sim_arrivals": original_arrivals * 1.30,
            "sim_demand": original_demand * 1.20,
        },
    ]

    scenarios = []
    for sc in scenario_defs:
        sim = calculate_supply_demand_mismatch(
            expected_arrivals=sc["sim_arrivals"],
            estimated_demand=sc["sim_demand"],
            opening_stock=opening_stock,
            target_closing_stock=target_closing_stock,
        )
        scenarios.append(
            {
                "id": sc["id"],
                "name": sc["name"],
                "description": sc["description"],
                "original_arrivals": round(original_arrivals, 2),
                "simulated_arrivals": round(sc["sim_arrivals"], 2),
                "original_demand": round(original_demand, 2),
                "simulated_demand": round(sc["sim_demand"], 2),
                "original_mismatch": baseline["mismatch"],
                "original_mismatch_percentage": baseline["mismatch_percentage"],
                "original_status": baseline["classification"],
                "simulated_mismatch": sim["mismatch"],
                "simulated_mismatch_percentage": sim["mismatch_percentage"],
                "simulated_status": sim["classification"],
            }
        )

    return {
        "baseline": baseline,
        "scenarios": scenarios,
        "note": (
            "Illustrative supply-demand scenarios. No automatic price response is "
            "fabricated from mismatch shifts."
        ),
    }
