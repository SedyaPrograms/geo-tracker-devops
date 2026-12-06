from datetime import datetime, timezone
from typing import List, Optional
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Geo Tracker MVP", version="0.1.0")


class LocationIn(BaseModel):
    device_id: str = Field(..., min_length=1, max_length=100)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    accuracy: Optional[float] = Field(default=None, ge=0.0)
    recorded_at: Optional[datetime] = None


class LocationOut(BaseModel):
    id: int
    device_id: str
    latitude: float
    longitude: float
    accuracy: Optional[float]
    recorded_at: datetime


LOCATIONS_DB: List[LocationOut] = []
NEXT_ID = 1


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "geo-tracker-api"}


@app.post("/api/locations", response_model=LocationOut, status_code=201)
def create_location(payload: LocationIn):
    global NEXT_ID
    item = LocationOut(
        id=NEXT_ID,
        device_id=payload.device_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        accuracy=payload.accuracy,
        recorded_at=payload.recorded_at or datetime.now(timezone.utc),
    )
    LOCATIONS_DB.append(item)
    NEXT_ID += 1
    return item


@app.get("/api/locations", response_model=List[LocationOut])
def list_locations():
    return LOCATIONS_DB
