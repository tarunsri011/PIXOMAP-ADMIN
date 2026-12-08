from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/api/triage", tags=["Wrong Location Triage"])

@router.get("/venue/{venue_id}")
def get_triage_reports(venue_id: str, db: Session = Depends(get_db)):
    reports = db.query(models.TriageReportModel).filter(models.TriageReportModel.venue_id == venue_id).all()
    if not reports:
        # Seed mock report if none exist
        mock = models.TriageReportModel(
            report_id=f"rep_{venue_id}_1",
            venue_id=venue_id,
            user_reported_lat=37.7749,
            user_reported_lng=-122.4194,
            ble_snapshot_json={"nearest_beacon": "bcn_01", "rssi": -65},
            status="open"
        )
        db.add(mock)
        db.commit()
        reports = [mock]
    return reports
