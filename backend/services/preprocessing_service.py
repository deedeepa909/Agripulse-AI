from sqlalchemy.orm import Session
from sqlalchemy import func
import pandas as pd
import numpy as np
from typing import Optional

from database import Dataset, MarketPrice


def get_market_summary(db: Session, commodity: str, dataset_id: Optional[int] = None):
    query = db.query(
        MarketPrice.market,
        func.count(MarketPrice.id).label("records"),
        func.avg(MarketPrice.modal_price).label("average_price"),
        func.avg(MarketPrice.arrival_quantity).label("average_arrival"),
        func.sum(MarketPrice.arrival_quantity).label("total_arrival"),
        func.max(MarketPrice.modal_price).label("highest_price"),
        func.min(MarketPrice.modal_price).label("lowest_price"),
        func.max(MarketPrice.date).label("latest_date"),
    ).filter(MarketPrice.commodity.ilike(commodity))

    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)

    results = query.group_by(MarketPrice.market).order_by(MarketPrice.market).all()

    return [
        {
            "market": row.market,
            "records": row.records,
            "average_price": round(float(row.average_price), 2),
            "average_arrival": round(float(row.average_arrival), 2),
            "total_arrival": round(float(row.total_arrival), 2),
            "highest_price": round(float(row.highest_price), 2),
            "lowest_price": round(float(row.lowest_price), 2),
            "latest_date": str(row.latest_date),
        }
        for row in results
    ]


def get_price_history(
    db: Session,
    commodity: str,
    market: str,
    dataset_id: Optional[int] = None,
):
    query = db.query(MarketPrice).filter(
        MarketPrice.commodity.ilike(commodity),
        MarketPrice.market.ilike(market),
    )
    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)

    results = query.order_by(MarketPrice.date).all()

    return [
        {
            "date": str(row.date),
            "price": float(row.modal_price),
            "arrival_quantity": float(row.arrival_quantity),
            "is_actual": bool(row.is_actual),
        }
        for row in results
    ]


def get_available_commodities(db: Session, dataset_id: Optional[int] = None):
    query = db.query(MarketPrice.commodity).distinct()
    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)
    results = query.order_by(MarketPrice.commodity).all()
    return [row[0] for row in results]


def get_available_markets(
    db: Session,
    commodity: Optional[str] = None,
    dataset_id: Optional[int] = None,
):
    query = db.query(MarketPrice.market).distinct()
    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)
    if commodity:
        query = query.filter(MarketPrice.commodity.ilike(commodity))
    results = query.order_by(MarketPrice.market).all()
    return [row[0] for row in results]


def get_platform_overview(db: Session, dataset_id: Optional[int] = None):
    total_datasets = db.query(func.count(Dataset.id)).scalar() or 0

    query = db.query(MarketPrice)
    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)
    rows = query.all()

    if not rows:
        return {
            "total_datasets": total_datasets,
            "total_records": 0,
            "total_commodities": 0,
            "total_markets": 0,
            "commodities": [],
            "markets": [],
            "commodity_comparison": [],
            "market_comparison": [],
        }

    df = pd.DataFrame(
        [
            {
                "date": str(r.date),
                "commodity": r.commodity,
                "market": r.market,
                "modal_price": float(r.modal_price),
                "arrival_quantity": float(r.arrival_quantity),
            }
            for r in rows
        ]
    )

    commodity_comp = (
        df.groupby("commodity", as_index=False)
        .agg(
            records=("modal_price", "count"),
            average_price=("modal_price", "mean"),
            min_price=("modal_price", "min"),
            max_price=("modal_price", "max"),
            average_arrival=("arrival_quantity", "mean"),
            total_arrival=("arrival_quantity", "sum"),
        )
        .sort_values("commodity")
    )

    market_comp = (
        df.groupby("market", as_index=False)
        .agg(
            records=("modal_price", "count"),
            average_price=("modal_price", "mean"),
            average_arrival=("arrival_quantity", "mean"),
            total_arrival=("arrival_quantity", "sum"),
        )
        .sort_values("market")
    )

    return {
        "total_datasets": int(total_datasets),
        "total_records": int(len(df)),
        "total_commodities": int(df["commodity"].nunique()),
        "total_markets": int(df["market"].nunique()),
        "commodities": sorted(df["commodity"].unique().tolist()),
        "markets": sorted(df["market"].unique().tolist()),
        "commodity_comparison": [
            {
                "commodity": row["commodity"],
                "records": int(row["records"]),
                "average_price": round(float(row["average_price"]), 2),
                "min_price": round(float(row["min_price"]), 2),
                "max_price": round(float(row["max_price"]), 2),
                "average_arrival": round(float(row["average_arrival"]), 2),
                "total_arrival": round(float(row["total_arrival"]), 2),
            }
            for _, row in commodity_comp.iterrows()
        ],
        "market_comparison": [
            {
                "market": row["market"],
                "records": int(row["records"]),
                "average_price": round(float(row["average_price"]), 2),
                "average_arrival": round(float(row["average_arrival"]), 2),
                "total_arrival": round(float(row["total_arrival"]), 2),
            }
            for _, row in market_comp.iterrows()
        ],
    }


def get_detailed_market_analysis(
    db: Session,
    commodity: str,
    market: str,
    dataset_id: Optional[int] = None,
):
    query = db.query(MarketPrice).filter(
        MarketPrice.commodity.ilike(commodity),
        MarketPrice.market.ilike(market),
    )
    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)

    rows = query.order_by(MarketPrice.date).all()
    if not rows:
        return None

    df = pd.DataFrame(
        [
            {
                "date": str(r.date),
                "modal_price": float(r.modal_price),
                "arrival_quantity": float(r.arrival_quantity),
            }
            for r in rows
        ]
    )

    prices = df["modal_price"].to_numpy(dtype=float)
    arrivals = df["arrival_quantity"].to_numpy(dtype=float)

    df["ma_7"] = df["modal_price"].rolling(window=7, min_periods=1).mean().round(2)

    return {
        "commodity": commodity,
        "market": market,
        "record_count": int(len(df)),
        "average_modal_price": round(float(np.mean(prices)), 2),
        "max_modal_price": round(float(np.max(prices)), 2),
        "min_modal_price": round(float(np.min(prices)), 2),
        "latest_modal_price": round(float(prices[-1]), 2),
        "price_std_dev": round(float(np.std(prices)), 2),
        "average_arrival_quantity": round(float(np.mean(arrivals)), 2),
        "total_arrival_quantity": round(float(np.sum(arrivals)), 2),
        "latest_date": df["date"].iloc[-1],
        "historical_trend": [
            {
                "date": row["date"],
                "modal_price": round(float(row["modal_price"]), 2),
                "ma_7": float(row["ma_7"]),
                "arrival_quantity": round(float(row["arrival_quantity"]), 2),
            }
            for _, row in df.iterrows()
        ],
    }
