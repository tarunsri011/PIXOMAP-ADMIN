from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/api/analytics", tags=["Analytics & Quality"])

@router.get("/fleet/{venue_id}")
def get_fleet_analytics(venue_id: str, db: Session = Depends(get_db)):
    beacons = db.query(models.BeaconModel).filter(models.BeaconModel.venue_id == venue_id).all()
    total = len(beacons)
    online = sum(1 for b in beacons if b.status in ["installed", "verified"])
    low_battery = sum(1 for b in beacons if b.battery_pct < 20)
    offline = total - online

    return {
        "venue_id": venue_id,
        "total_beacons": total,
        "online_beacons": online,
        "offline_beacons": offline,
        "low_battery_count": low_battery,
        "fleet_uptime_pct": (online / total * 100) if total > 0 else 100.0
    }
