import re
import sys,os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.db import SessionLocal
from app.models import Category
from sqlalchemy import text
from scripts.categories_data import CATEGORIES

def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def seed():
    db = SessionLocal()
    try:
        """
        db.execute(text("DELETE FROM professional_profile_categories"))
        db.commit()
        print("Cleared professional_profile_categories")
        """
        db.execute(text("TRUNCATE TABLE professional_profile_categories RESTART IDENTITY CASCADE"))
        db.execute(text("TRUNCATE TABLE categories RESTART IDENTITY CASCADE"))
        db.commit()
        print("Cleared and reset IDs")
        
        db.query(Category).delete()
        db.commit()
        print("Cleared old categories")

        for name, suggestions in CATEGORIES:
            slug = slugify(name)
            db.add(Category(name=name, slug=slug, suggestions=suggestions))
            print(f"{name}")

        db.commit()
        print("\nDone")
    finally:
        db.close()

if __name__ == "__main__":
    seed()