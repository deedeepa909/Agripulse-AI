from typing import List, Dict, Any


def recommend_best_market(
    commodity: str,
    quantity_quintals: float,
    origin_market: str,
    markets: List[Dict[str, Any]],
):
    quantity_tonnes = quantity_quintals / 10.0
    evaluated = []

    for m in markets:
        selling_price = float(m["selling_price"])
        distance_km = float(m["distance_km"])
        cost_per_tonne_km = float(m["transport_cost_per_tonne_km"])

        gross_revenue = selling_price * quantity_quintals
        transport_cost = distance_km * cost_per_tonne_km * quantity_tonnes
        net_revenue = gross_revenue - transport_cost

        evaluated.append(
            {
                "market": m["market"],
                "selling_price": round(selling_price, 2),
                "distance_km": round(distance_km, 2),
                "transport_cost_per_tonne_km": round(cost_per_tonne_km, 2),
                "quantity_tonnes": round(quantity_tonnes, 3),
                "gross_revenue": round(gross_revenue, 2),
                "transport_cost": round(transport_cost, 2),
                "net_revenue": round(net_revenue, 2),
            }
        )

    evaluated.sort(key=lambda x: x["net_revenue"], reverse=True)
    best = evaluated[0]

    if len(evaluated) > 1:
        second = evaluated[1]
        diff = round(best["net_revenue"] - second["net_revenue"], 2)
        explanation = (
            f"{best['market']} yields the highest estimated net revenue of "
            f"INR {best['net_revenue']:,.2f} for {quantity_quintals} q of {commodity} "
            f"(INR {diff:,.2f} higher than {second['market']} after accounting for "
            f"INR {best['transport_cost']:,.2f} transport cost from {origin_market})."
        )
    else:
        explanation = (
            f"{best['market']} yields an estimated net revenue of "
            f"INR {best['net_revenue']:,.2f} for {quantity_quintals} q of {commodity}."
        )

    return {
        "commodity": commodity,
        "origin_market": origin_market,
        "quantity_quintals": round(quantity_quintals, 2),
        "quantity_tonnes": round(quantity_tonnes, 3),
        "recommended_market": best["market"],
        "explanation": explanation,
        "ranked_markets": evaluated,
    }
