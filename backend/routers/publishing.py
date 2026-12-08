from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, hashlib, json
from datetime import datetime

router = APIRouter(prefix="/api/publishing", tags=["Staging & Publishing"])

@router.post("/publish/{venue_id}")
def publish_venue_package(venue_id: str, publisher: str = "Admin User", db: Session = Depends(get_db)):
    venue = db.query(models.VenueModel).filter(models.VenueModel.venue_id == venue_id).first()
    if not venue:
        raise HTTPException(status_code=404, detail="Venue not found.")

    # Gather venue data for package
    levels = db.query(models.LevelModel).filter(models.LevelModel.venue_id == venue_id).all()
    beacons = db.query(models.BeaconModel).filter(models.BeaconModel.venue_id == venue_id).all()
    pois = db.query(models.POIModel).filter(models.POIModel.venue_id == venue_id).all()

    new_version = venue.active_pkg_ver + 1
    
    package_payload = {
        "venue_id": venue_id,
        "version": new_version,
        "published_at": datetime.utcnow().isoformat(),
        "levels": len(levels),
        "beacons": len(beacons),
        "pois": len(pois)
    }

    payload_str = json.dumps(package_payload, sort_keys=True)
    sha256_hash = hashlib.sha256(payload_str.encode()).hexdigest()
    signature = f"ed25519:sig_{sha256_hash[:32]}"

    # Save package record
    pkg_record = models.VenuePackageModel(
        package_id=f"pkg_{venue_id}_v{new_version}",
        venue_id=venue_id,
        version=new_version,
        package_url=f"https://cdn.pixomaps.io/venues/{venue_id}/v{new_version}.tar.gz",
        signature=signature,
        published_by=publisher
    )
    
    venue.active_pkg_ver = new_version
    venue.status = "live"
    
    db.add(pkg_record)
    db.commit()

    return {
        "status": "success",
        "venue_id": venue_id,
        "version": new_version,
        "signature": signature,
        "package_url": pkg_record.package_url
    }
