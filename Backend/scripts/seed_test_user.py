import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.db import SessionLocal
from app.models import User, UserRole, CustomerProfile
from app.security import hash_password

if __name__ == "__main__":
    db = SessionLocal()

    if db.query(User).filter(User.email == "test@lp.com").first():
        print("already exists")
        db.close()
        exit()

    user = User(
        email="test@lp.com",
        first_name="Test",
        last_name="User",
        password_hash=hash_password("Test@1234"),
        role=UserRole.customer,
    )
    db.add(user)
    db.flush()
    db.add(CustomerProfile(user_id=user.id))
    db.commit()
    db.close()
    print("done - test@lp.com / Test@1234")