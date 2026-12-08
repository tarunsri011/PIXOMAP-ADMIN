from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class VenueCreate(BaseModel):
    venue_id: str
    org_id: str
    name: str
    address: Optional[str] = None
    timezone: Optional[str] = "UTC"
    boundary_geojson: Optional[Dict[str, Any]] = None

class VenueOut(VenueCreate):
    status: str
    active_pkg_ver: int

    class Config:
        from_attributes = True

class LevelCreate(BaseModel):
    level_id: str
    venue_id: str
    ordinal: int
    short_name: str
    elevation_m: float = 0.0
    blueprint_url: Optional[str] = None
    px_per_meter: float = 100.0

class LevelOut(LevelCreate):
    class Config:
        from_attributes = True

class BeaconCreate(BaseModel):
    beacon_id: str
    venue_id: str
    level_id: str
    protocol: str = "iBeacon"
    uuid: str
    major: int
    minor: int
    mac: Optional[str] = None
    lat: float
    lng: float
    height_m: float = 2.5
    tx_power: int = 0
    rssi_1m: int = -59
    adv_ms: int = 350
    battery_pct: int = 100
    status: str = "installed"

class BeaconOut(BeaconCreate):
    class Config:
        from_attributes = True

class POICreate(BaseModel):
    poi_id: str
    venue_id: str
    level_id: str
    title: str
    category: str
    aliases: Optional[List[str]] = []
    hours_json: Optional[Dict[str, Any]] = None
    point_geojson: Dict[str, Any]
    entry_node_id: Optional[str] = None
    i18n_json: Optional[Dict[str, Any]] = None

class POIOut(POICreate):
    class Config:
        from_attributes = True
