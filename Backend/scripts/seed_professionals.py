import os,sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.db import SessionLocal
from app.models import Category, City, ProfessionalProfile, User, UserRole
from app.security import hash_password
from scripts.professionals_data import PROFESSIONALS

DEFAULT_PASSWORD = "Test@1234"

def get_city_map(db):
    city_map = {}
    for city in db.query(City).all():
        city_map[city.name_en] = city
        city_map[city.name_hu] = city
    return city_map

def get_category_map(db):
    return {category.name: category for category in db.query(Category).all()}

def create_professional(db, item, cities_by_name, categories_by_name):
    city = cities_by_name.get(item["city"])
    if not city:
        raise ValueError(f"City '{item['city']}' not found. Seed cities first.")

    categories = []
    for category_name in item["categories"]:
        category = categories_by_name.get(category_name)
        if not category:
            raise ValueError(f"Category '{category_name}' not found. Seed categories first.")
        categories.append(category)

    existing_user = db.query(User).filter(User.email == item["email"]).first()
    if existing_user:
        print(f"Skipping existing professional: {item['email']}")
        return False

    user = User(
        email=item["email"],
        first_name=item["first_name"],
        last_name=item["last_name"],
        password_hash=hash_password(DEFAULT_PASSWORD),
        role=UserRole.professional,
    )
    db.add(user)
    db.flush()

    profile = ProfessionalProfile(
        user_id=user.id,
        city=city.name_en,
        city_id=city.id,
        service_areas=item["service_areas"],
        years_experience=item["years_experience"],
        bio=item["bio"],
        starting_price=item["starting_price"],
        phone=item["phone"],
        profile_image_url=None,
        revolut_tag=None,
        wise_tag=None,
    )
    profile.categories = categories
    db.add(profile)
    print(f"Added professional: {item['email']}")
    return True

def seed():
    db = SessionLocal()
    try:
        cities_by_name = get_city_map(db)
        categories_by_name = get_category_map(db)

        created_count = 0
        for item in PROFESSIONALS:
            created = create_professional(db, item, cities_by_name, categories_by_name)
            if created:
                created_count += 1

        db.commit()
        print(f"\nSeeded {created_count} professionals")
        print(f"Login password for all seeded professionals: {DEFAULT_PASSWORD}")
    except Exception as exc:
        db.rollback()
        print(f"Error: {exc}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed()
