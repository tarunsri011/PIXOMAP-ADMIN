import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database import Base, get_db
from main import app
import models

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "operational"

def test_create_venue_and_publish():
    # 1. Create org first
    org = models.OrganisationModel(org_id="org_pixelonics", name="Pixelonics Tech")
    db = TestingSessionLocal()
    db.merge(org)
    db.commit()
    db.close()

    # 2. Create venue
    venue_payload = {
        "venue_id": "ven_test_01",
        "org_id": "org_pixelonics",
        "name": "Pixelonics HQ",
        "address": "123 Tech Park",
        "timezone": "UTC"
    }
    response = client.post("/api/venues/", json=venue_payload)
    assert response.status_code == 200
    data = response.json()
    assert data["venue_id"] == "ven_test_01"
    assert data["status"] == "draft"

    # 3. Publish venue package
    pub_response = client.post("/api/publishing/publish/ven_test_01")
    assert pub_response.status_code == 200
    pub_data = pub_response.json()
    assert pub_data["status"] == "success"
    assert pub_data["version"] == 1
    assert "ed25519" in pub_data["signature"]
