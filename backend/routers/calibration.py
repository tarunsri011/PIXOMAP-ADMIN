from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List

router = APIRouter(prefix="/api/calibration", tags=["Walk-Test Calibration"])

class WalkTestSample(BaseModel):
    distance_meters: float
    measured_rssi: float
    rssi_1m: float = -59.0

@router.post("/fit-path-loss")
def fit_path_loss(samples: List[WalkTestSample]):
    """
    Computes path-loss exponent (n) using log-distance path loss model:
    RSSI = -10 * n * log10(d) + RSSI_1m
    => n = (RSSI_1m - RSSI) / (10 * log10(d))
    """
    import math
    if not samples:
        raise HTTPException(status_code=400, detail="No walk-test samples provided.")
    
    n_values = []
    for s in samples:
        if s.distance_meters > 0:
            n = (s.rssi_1m - s.measured_rssi) / (10 * math.log10(s.distance_meters))
            if 1.0 <= n <= 5.0: # Valid indoor RF bounds
                n_values.append(n)
    
    avg_n = sum(n_values) / len(n_values) if n_values else 2.4
    
    return {
        "status": "success",
        "fitted_path_loss_exponent": round(avg_n, 2),
        "samples_processed": len(samples),
        "recommended_action": "Store n in zone parameters for accurate trilateration."
    }
