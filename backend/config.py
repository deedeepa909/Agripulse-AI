from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

DATABASE_DIR = BASE_DIR / "database"
DATASET_DIR = BASE_DIR / "datasets"

RAW_DATA_DIR = DATASET_DIR / "raw"
PROCESSED_DATA_DIR = DATASET_DIR / "processed"

DATABASE_URL = f"sqlite:///{(DATABASE_DIR / 'agri_market.db').as_posix()}"

APP_NAME = "Agricultural Market Intelligence API"
APP_VERSION = "1.0.0"
