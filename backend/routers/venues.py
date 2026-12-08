from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/venues", tags=["Venues & Floors"])

@router.post("/", response_model=schemas.VenueOut)
def create_venue(venue: schemas.VenueCreate, db: Session = Depends(get_db)):
    db_venue = db.query(models.VenueModel).filter(models.VenueModel.venue_id == venue.venue_id).first()
    if db_venue:
        raise HTTPException(status_code=400, detail="Venue ID already exists.")
    
    new_venue = models.VenueModel(**venue.dict(), status="draft", active_pkg_ver=0)
    db.add(new_venue)
    db.commit()
    db.refresh(new_venue)
    return new_venue

@router.get("/", response_model=list[schemas.VenueOut])
def list_venues(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.VenueModel).offset(skip).limit(limit).all()

@router.post("/levels", response_model=schemas.LevelOut)
def create_level(level: schemas.LevelCreate, db: Session = Depends(get_db)):
    venue = db.query(models.VenueModel).filter(models.VenueModel.venue_id == level.venue_id).first()
    if not venue:
        raise HTTPException(status_code=404, detail="Venue not found.")
    
    new_level = models.LevelModel(**level.dict())
    db.add(new_level)
    db.commit()
    db.refresh(new_level)
    return new_level
