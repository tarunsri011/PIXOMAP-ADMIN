from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/beacons", tags=["Beacon Registry"])

@router.post("/", response_model=schemas.BeaconOut)
def register_beacon(beacon: schemas.BeaconCreate, db: Session = Depends(get_db)):
    # Check duplicate UUID/Major/Minor
    conflict = db.query(models.BeaconModel).filter(
        models.BeaconModel.uuid == beacon.uuid,
        models.BeaconModel.major == beacon.major,
        models.BeaconModel.minor == beacon.minor
    ).first()
    if conflict:
        raise HTTPException(status_code=400, detail="Duplicate UUID/Major/Minor detected across fleet.")

    new_beacon = models.BeaconModel(**beacon.dict())
    db.add(new_beacon)
    db.commit()
    db.refresh(new_beacon)
    return new_beacon

@router.get("/venue/{venue_id}", response_model=list[schemas.BeaconOut])
def get_venue_beacons(venue_id: str, db: Session = Depends(get_db)):
    return db.query(models.BeaconModel).filter(models.BeaconModel.venue_id == venue_id).all()
