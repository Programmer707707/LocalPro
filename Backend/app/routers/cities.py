from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.deps import get_db
from app.models import City
from app.schemas import CityOut

router = APIRouter(prefix="/cities", tags=["cities"])

@router.get("/", response_model=list[CityOut])
def list_cities(
    request: Request,
    db: Session = Depends(get_db),
    q: str | None = Query(default=None, min_length=1),
    limit: int = Query(default=50, ge=1, le=200),
):
    query = db.query(City)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(or_(City.name_hu.ilike(like), City.name_en.ilike(like)))

    cities = query.order_by(City.name_hu.asc()).limit(limit).all()
    lang = (request.headers.get("accept-language") or "hu").lower()
    use_hu = lang.startswith("hu")

    return [
        {
            "id": c.id,
            "name_hu": c.name_hu,
            "name_en": c.name_en,
            "display_name": c.name_hu if use_hu else c.name_en,
        }
        for c in cities
    ]
