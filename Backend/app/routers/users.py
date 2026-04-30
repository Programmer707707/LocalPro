from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.deps import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas import UserOut, UserUpdate
from fastapi import HTTPException

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user

@router.put("/me", response_model=UserOut)
def update_me(
    data: UserUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    payload = data.model_dump(exclude_unset=True)
    for k, v in payload.items():
        setattr(user, k, v)
    db.commit()
    db.refresh(user)
    return user

@router.delete("/me", status_code=204)
def delete_my_account(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    try:
        if user.role.value == "professional":
            db.execute(text("DELETE FROM professional_profile_categories WHERE professional_profile_id IN (SELECT id FROM professional_profiles WHERE user_id = :uid)"), {"uid": user.id})
            db.execute(text("DELETE FROM professional_portfolio_images WHERE professional_profile_id IN (SELECT id FROM professional_profiles WHERE user_id = :uid)"), {"uid": user.id})
            db.execute(text("DELETE FROM reports WHERE reporter_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM reports WHERE reported_review_id IN (SELECT id FROM reviews WHERE professional_user_id = :uid)"), {"uid": user.id})
            db.execute(text("DELETE FROM reports WHERE reported_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM reviews WHERE professional_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM favorites WHERE professional_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM professional_profiles WHERE user_id = :uid"), {"uid": user.id})
        elif user.role.value == "customer":
            db.execute(text("DELETE FROM reports WHERE reporter_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM reports WHERE reported_review_id IN (SELECT id FROM reviews WHERE customer_user_id = :uid)"), {"uid": user.id})
            db.execute(text("DELETE FROM reviews WHERE customer_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM favorites WHERE customer_user_id = :uid"), {"uid": user.id})
            db.execute(text("DELETE FROM customer_profiles WHERE user_id = :uid"), {"uid": user.id})

        db.execute(text("DELETE FROM otp_codes WHERE email = :email"), {"email": user.email})
        db.delete(user)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="failed_to_delete_account")
