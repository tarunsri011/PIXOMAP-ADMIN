from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models
from routers import venues, beacons, publishing, analytics, pois, calibration, triage

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Pixomaps Admin Console & Fleet API",
    description="Backend API prototype for multi-floor indoor mapping, BLE beacon registry, and signed venue package distribution.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(venues.router)
app.include_router(beacons.router)
app.include_router(publishing.router)
app.include_router(analytics.router)
app.include_router(pois.router)
app.include_router(calibration.router)
app.include_router(triage.router)

@app.get("/")
def read_root():
    return {
        "service": "Pixomaps Admin & Fleet API",
        "status": "operational",
        "docs_url": "/docs"
    }
