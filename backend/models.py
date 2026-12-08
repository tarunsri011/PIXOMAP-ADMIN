from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base
import enum

class VenueStatus(str, enum.Enum):
    draft = "draft"
    staging = "staging"
    live = "live"
    archived = "archived"

class BeaconStatus(str, enum.Enum):
    planned = "planned"
    provisioned = "provisioned"
    installed = "installed"
    verified = "verified"
    degraded = "degraded"
    retired = "retired"

class OrganisationModel(Base):
    __tablename__ = "organisations"

    org_id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    plan_tier = Column(String, default="enterprise")
    sso_config = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    venues = relationship("VenueModel", back_populates="organisation")

class VenueModel(Base):
    __tablename__ = "venues"

    venue_id = Column(String, primary_key=True, index=True)
    org_id = Column(String, ForeignKey("organisations.org_id"), nullable=False)
    name = Column(String, nullable=False)
    address = Column(String, nullable=True)
    timezone = Column(String, default="UTC")
    status = Column(String, default=VenueStatus.draft)
    active_pkg_ver = Column(Integer, default=0)
    boundary_geojson = Column(JSON, nullable=True)

    organisation = relationship("OrganisationModel", back_populates="venues")
    levels = relationship("LevelModel", back_populates="venue", cascade="all, delete-orphan")
    beacons = relationship("BeaconModel", back_populates="venue", cascade="all, delete-orphan")
    pois = relationship("POIModel", back_populates="venue", cascade="all, delete-orphan")
    geofences = relationship("GeofenceModel", back_populates="venue", cascade="all, delete-orphan")

class LevelModel(Base):
    __tablename__ = "levels"

    level_id = Column(String, primary_key=True, index=True)
    venue_id = Column(String, ForeignKey("venues.venue_id"), nullable=False)
    ordinal = Column(Integer, nullable=False)
    short_name = Column(String, nullable=False)
    elevation_m = Column(Float, default=0.0)
    blueprint_url = Column(String, nullable=True)
    px_per_meter = Column(Float, default=100.0)

    venue = relationship("VenueModel", back_populates="levels")

class BeaconModel(Base):
    __tablename__ = "beacons"

    beacon_id = Column(String, primary_key=True, index=True)
    venue_id = Column(String, ForeignKey("venues.venue_id"), nullable=False)
    level_id = Column(String, ForeignKey("levels.level_id"), nullable=False)
    protocol = Column(String, default="iBeacon")
    uuid = Column(String, nullable=False, index=True)
    major = Column(Integer, nullable=False)
    minor = Column(Integer, nullable=False)
    mac = Column(String, nullable=True)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    height_m = Column(Float, default=2.5)
    tx_power = Column(Integer, default=0)
    rssi_1m = Column(Integer, default=-59)
    adv_ms = Column(Integer, default=350)
    battery_pct = Column(Integer, default=100)
    status = Column(String, default=BeaconStatus.installed)

    venue = relationship("VenueModel", back_populates="beacons")

class POIModel(Base):
    __tablename__ = "pois"

    poi_id = Column(String, primary_key=True, index=True)
    venue_id = Column(String, ForeignKey("venues.venue_id"), nullable=False)
    level_id = Column(String, ForeignKey("levels.level_id"), nullable=False)
    title = Column(String, nullable=False)
    category = Column(String, nullable=False)
    aliases = Column(JSON, nullable=True)
    hours_json = Column(JSON, nullable=True)
    point_geojson = Column(JSON, nullable=False)
    entry_node_id = Column(String, nullable=True)
    i18n_json = Column(JSON, nullable=True)

    venue = relationship("VenueModel", back_populates="pois")

class GeofenceModel(Base):
    __tablename__ = "geofences"

    fence_id = Column(String, primary_key=True, index=True)
    venue_id = Column(String, ForeignKey("venues.venue_id"), nullable=False)
    level_id = Column(String, ForeignKey("levels.level_id"), nullable=False)
    name = Column(String, nullable=False)
    zone_type = Column(String, default="exhibit")
    polygon_geojson = Column(JSON, nullable=False)
    trigger_rules_json = Column(JSON, nullable=True)

    venue = relationship("VenueModel", back_populates="geofences")

class VenuePackageModel(Base):
    __tablename__ = "venue_packages"

    package_id = Column(String, primary_key=True, index=True)
    venue_id = Column(String, index=True, nullable=False)
    version = Column(Integer, nullable=False)
    package_url = Column(String, nullable=False)
    signature = Column(String, nullable=False)
    published_by = Column(String, nullable=False)
    published_at = Column(DateTime, default=datetime.utcnow)

class TriageReportModel(Base):
    __tablename__ = "triage_reports"

    report_id = Column(String, primary_key=True, index=True)
    venue_id = Column(String, nullable=False)
    user_reported_lat = Column(Float, nullable=False)
    user_reported_lng = Column(Float, nullable=False)
    ble_snapshot_json = Column(JSON, nullable=False)
    status = Column(String, default="open") # open, resolved
    created_at = Column(DateTime, default=datetime.utcnow)
