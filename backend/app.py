from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import APP_NAME, APP_VERSION
from database import init_db

from api.datasets import router as dataset_router
from api.markets import router as market_router
from api.forecasting import router as forecasting_router
from api.supply_demand import router as supply_demand_router
from api.recommendations import router as recommendations_router
from api.simulation import router as simulation_router

app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="Agricultural supply-demand mismatch and price intelligence platform"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5188",
        "http://127.0.0.1:5188",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "*",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db()


app.include_router(dataset_router)
app.include_router(market_router)
app.include_router(forecasting_router)
app.include_router(supply_demand_router)
app.include_router(recommendations_router)
app.include_router(simulation_router)


@app.get("/")
def home():
    return {
        "message": "Agricultural Market Intelligence API is running",
        "version": APP_VERSION
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "database": "initialized"
    }
