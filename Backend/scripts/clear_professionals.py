import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.db import SessionLocal
from sqlalchemy import text

def clear():
    db = SessionLocal()
    try:
        db.execute(text("DELETE FROM professional_profile_categories"))
        db.execute(text("DELETE FROM professional_portfolio_images"))
        db.execute(text("DELETE FROM reports WHERE reported_user_id IN (SELECT user_id FROM professional_profiles)"))
        db.execute(text("DELETE FROM reports WHERE reported_review_id IN (SELECT id FROM reviews WHERE professional_user_id IN (SELECT user_id FROM professional_profiles))"))
        db.execute(text("DELETE FROM reviews WHERE professional_user_id IN (SELECT user_id FROM professional_profiles)"))
        db.execute(text("DELETE FROM favorites WHERE professional_user_id IN (SELECT user_id FROM professional_profiles)"))
        db.execute(text("DELETE FROM otp_codes WHERE email IN (SELECT email FROM users WHERE role = 'professional')"))
        db.execute(text("DELETE FROM professional_profiles"))
        db.execute(text("DELETE FROM users WHERE role = 'professional'"))

        db.commit()
        print("Done — all professionals and related data deleted.")
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    clear()