from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from pathlib import Path
import shutil
import uuid
import pandas as pd

from database import get_db, Dataset, MarketPrice
from config import RAW_DATA_DIR
from services.data_service import validate_csv

router = APIRouter(prefix="/datasets", tags=["Datasets"])


@router.post("/upload")
def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported"
        )

    RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)

    safe_filename = Path(file.filename).name
    file_path = RAW_DATA_DIR / f"{uuid.uuid4().hex}_{safe_filename}"

    try:
        # Save uploaded file
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # DEBUG INFORMATION
        print("\n========== UPLOAD DEBUG ==========")
        print("Original filename:", file.filename)
        print("Saved filename:", file_path.name)
        print("Saved file size:", file_path.stat().st_size)

        with file_path.open("rb") as debug_file:
            print("First line of uploaded file:", debug_file.readline())

        # Check whether the uploaded CSV is readable
        preview = pd.read_csv(file_path, nrows=2)
        print("Detected CSV columns:", preview.columns.tolist())

        # Validate uploaded CSV
        df = validate_csv(file_path)

        print("Validation successful")
        print("Valid records:", len(df))

        # Clean data
        df["Commodity"] = df["Commodity"].astype(str).str.strip()
        df["Market"] = df["Market"].astype(str).str.strip()

        df = df.drop_duplicates(
            subset=["Date", "Commodity", "Market"],
            keep="last"
        )

        if df.empty:
            raise ValueError("No valid records available for import")

        commodity = ", ".join(
            sorted(df["Commodity"].unique())
        )

        # Save dataset information
        dataset = Dataset(
            filename=safe_filename,
            commodity=commodity,
            record_count=len(df),
            status="imported"
        )

        db.add(dataset)
        db.flush()

        # Save market records
        records = []

        for row in df.to_dict(orient="records"):
            records.append(
                MarketPrice(
                    dataset_id=dataset.id,
                    date=row["Date"],
                    commodity=row["Commodity"],
                    market=row["Market"],
                    modal_price=float(row["Modal_Price"]),
                    arrival_quantity=float(row["Arrival_Quantity"]),
                    is_actual=True
                )
            )

        db.add_all(records)
        db.commit()

        print("Database import successful")
        print("Dataset ID:", dataset.id)
        print("Records saved:", len(records))
        print("==================================\n")

        return {
            "message": "Dataset successfully imported",
            "dataset_id": dataset.id,
            "filename": safe_filename,
            "records_saved": len(records),
            "commodities": commodity,
            "markets": sorted(df["Market"].unique()),
            "validation_info": {
                "required_columns_verified": True,
                "duplicates_removed": True,
                "date_range": {
                    "start": str(df["Date"].min()),
                    "end": str(df["Date"].max()),
                },
            },
        }

    except Exception as exc:
        db.rollback()

        print("\n========== UPLOAD ERROR ==========")
        print("Error:", repr(exc))
        print("==================================\n")

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

    finally:
        file.file.close()


@router.get("/")
def list_datasets(db: Session = Depends(get_db)):
    datasets = db.query(Dataset).order_by(
        Dataset.id.desc()
    ).all()

    return [
        {
            "id": item.id,
            "filename": item.filename,
            "commodity": item.commodity,
            "records": item.record_count,
            "status": item.status
        }
        for item in datasets
    ]


@router.get("/{dataset_id}/records")
def get_dataset_records(
    dataset_id: int,
    db: Session = Depends(get_db)
):
    dataset = db.query(Dataset).filter(
        Dataset.id == dataset_id
    ).first()

    if not dataset:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    records = db.query(MarketPrice).filter(
        MarketPrice.dataset_id == dataset_id
    ).order_by(MarketPrice.date).all()

    return {
        "dataset_id": dataset_id,
        "total_records": len(records),
        "records": [
            {
                "date": str(row.date),
                "commodity": row.commodity,
                "market": row.market,
                "modal_price": row.modal_price,
                "arrival_quantity": row.arrival_quantity,
                "is_actual": row.is_actual
            }
            for row in records
        ]
    }
