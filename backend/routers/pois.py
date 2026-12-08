from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/pois", tags=["POIs & Amenities"])

@router.post("/", response_model=schemas.POIOut)
def create_poi(poi: schemas.POICreate, db: Session = Depends(get_db)):
    new_poi = models.POIModel(**poi.dict())
    db.add(new_poi)
    db.commit()
    db.refresh(new_poi)
    return new_poi

@router.get("/venue/{venue_id}", response_model=list[schemas.POIOut])
def get_venue_pois(venue_id: str, db: Session = Depends(get_db)):
    return db.query(models.POIModel).filter(models.POIModel.venue_id == venue_id).all()
