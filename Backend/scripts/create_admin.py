import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.db import SessionLocal
from app.models import User, UserRole
from app.security import hash_password


def create_admin():
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == "admin@example.com").first()
        if existing:
            print("Admin already exists.")
            return

        admin = User(
            email="admin@example.com",
            first_name="admin",
            last_name="admin",
            password_hash=hash_password("admin1234"),
            role=UserRole.admin,
        )
        db.add(admin)
        db.commit()
        print("Admin created successfully.")
        print("Email: admin@example.com")
        print("Password: admin1234")
    finally:
        db.close()

if __name__ == "__main__":
    create_admin()