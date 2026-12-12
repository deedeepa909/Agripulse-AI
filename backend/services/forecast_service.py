from datetime import timedelta
from typing import Optional
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from sqlalchemy.orm import Session

from database import MarketPrice


def generate_price_forecast(
    db: Session,
    commodity: str,
    market: str,
    horizon: int = 7,
    dataset_id: Optional[int] = None,
):
    if horizon not in (3, 5, 7):
        horizon = 7

    query = db.query(MarketPrice).filter(
        MarketPrice.commodity.ilike(commodity),
        MarketPrice.market.ilike(market),
    )
    if dataset_id is not None:
        query = query.filter(MarketPrice.dataset_id == dataset_id)

    rows = query.order_by(MarketPrice.date).all()

    if len(rows) < 20:
        return {
            "commodity": commodity,
            "market": market,
            "horizon": horizon,
            "sufficient_data": False,
            "message": (
                f"Insufficient historical data ({len(rows)} records). "
                "At least 20 chronological observations are required for train/test "
                "evaluation and forecasting."
            ),
            "record_count": len(rows),
        }

    df = (
        pd.DataFrame([{"date": r.date, "price": float(r.modal_price)} for r in rows])
        .groupby("date", as_index=False)["price"]
        .mean()
        .sort_values("date")
    )

    series = df["price"].to_numpy(dtype=float)
    dates = df["date"].tolist()

    # Strict chronological train/test split (no future leakage)
    split_idx = max(14, int(len(series) * 0.8))
    if len(series) - split_idx < 4:
        split_idx = len(series) - 4

    train_series = series[:split_idx]
    test_series = series[split_idx:]
    test_dates = dates[split_idx:]

    # Naive previous-price baseline on test set
    naive_preds = np.concatenate([[train_series[-1]], test_series[:-1]])
    baseline_mae = float(mean_absolute_error(test_series, naive_preds))
    baseline_rmse = float(root_mean_squared_error(test_series, naive_preds))

    # Fit Holt-Winters / ExponentialSmoothing strictly on train_series
    model_name = "Holt-Winters Exponential Smoothing (Trend)"
    try:
        fitted_train = ExponentialSmoothing(
            train_series,
            trend="add",
            damped_trend=True,
            initialization_method="estimated",
        ).fit(optimized=True)
        model_test_preds = np.asarray(fitted_train.forecast(len(test_series)), dtype=float)
    except Exception:
        # Fallback to simple exponential smoothing if trend fails to converge
        model_name = "Simple Exponential Smoothing"
        fitted_train = ExponentialSmoothing(
            train_series,
            trend=None,
            initialization_method="estimated",
        ).fit(optimized=True)
        model_test_preds = np.asarray(fitted_train.forecast(len(test_series)), dtype=float)

    model_mae = float(mean_absolute_error(test_series, model_test_preds))
    model_rmse = float(root_mean_squared_error(test_series, model_test_preds))

    # Refit on full historical series for future horizon forecast
    try:
        full_model = ExponentialSmoothing(
            series,
            trend="add" if "Holt-Winters" in model_name else None,
            damped_trend="Holt-Winters" in model_name,
            initialization_method="estimated",
        ).fit(optimized=True)
        future_preds = np.asarray(full_model.forecast(horizon), dtype=float)
    except Exception:
        future_preds = np.full(horizon, float(series[-1]), dtype=float)

    last_date = dates[-1]
    forecast_points = []
    for step in range(1, horizon + 1):
        pred_val = max(1.0, float(future_preds[step - 1]))
        uncertainty = 1.96 * model_rmse * np.sqrt(step)
        forecast_points.append(
            {
                "date": str(last_date + timedelta(days=step)),
                "predicted_price": round(pred_val, 2),
                "lower_bound": round(max(1.0, pred_val - uncertainty), 2),
                "upper_bound": round(pred_val + uncertainty, 2),
            }
        )

    evaluation_series = [
        {
            "date": str(d),
            "actual_price": round(float(act), 2),
            "predicted_price": round(float(pred), 2),
            "naive_baseline_price": round(float(naive), 2),
        }
        for d, act, pred, naive in zip(
            test_dates, test_series, model_test_preds, naive_preds
        )
    ]

    return {
        "commodity": commodity,
        "market": market,
        "horizon": horizon,
        "sufficient_data": True,
        "model_name": model_name,
        "data_note": "Model-generated forecast from imported synthetic historical data",
        "record_count": len(series),
        "train_size": int(len(train_series)),
        "test_size": int(len(test_series)),
        "baseline_metrics": {
            "mae": round(baseline_mae, 2),
            "rmse": round(baseline_rmse, 2),
        },
        "model_metrics": {
            "mae": round(model_mae, 2),
            "rmse": round(model_rmse, 2),
        },
        "evaluation_series": evaluation_series,
        "forecast": forecast_points,
    }
