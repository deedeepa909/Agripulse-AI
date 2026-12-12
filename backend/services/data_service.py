import pandas as pd
from pathlib import Path

REQUIRED_COLUMNS = [
    "Date",
    "Commodity",
    "Market",
    "Modal_Price",
    "Arrival_Quantity"
]


def validate_csv(file_path: Path):

    df = pd.read_csv(file_path)

    # Normalize column names
    df.columns = [
        str(col).strip().replace(" ", "_")
        for col in df.columns
    ]

    # Check required columns
    missing = [
        col for col in REQUIRED_COLUMNS
        if col not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing required columns: {missing}")

    if df.empty:
        raise ValueError("CSV file is empty")

    # Clean text fields
    for column in ["Commodity", "Market"]:
        df[column] = df[column].astype("string").str.strip()

    # Convert numeric fields
    df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
    df["Modal_Price"] = pd.to_numeric(df["Modal_Price"], errors="coerce")
    df["Arrival_Quantity"] = pd.to_numeric(
        df["Arrival_Quantity"], errors="coerce"
    )

    # Remove invalid rows
    df = df.dropna(subset=REQUIRED_COLUMNS)

    if df.empty:
        raise ValueError("No valid records remain after cleaning")

    if (df["Modal_Price"] <= 0).any():
        raise ValueError("Modal prices must be positive")

    if (df["Arrival_Quantity"] < 0).any():
        raise ValueError("Arrival quantities cannot be negative")

    df["Date"] = df["Date"].dt.date

    return df