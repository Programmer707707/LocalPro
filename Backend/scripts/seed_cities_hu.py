import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.db import SessionLocal
from app.models import City
from sqlalchemy import text
from cities_data import CITIES

if __name__ == "__main__":
    db = SessionLocal()
    db.execute(text("TRUNCATE TABLE cities RESTART IDENTITY CASCADE"))
    db.commit()

    for name_hu, name_en in CITIES:
        db.add(City(name_hu=name_hu, name_en=name_en, country_code="HU"))

    db.commit()
    print(f"done, {len(CITIES)} cities added")
    db.close()