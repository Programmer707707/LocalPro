from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.deps import get_db
from app.deps import get_current_user
from app.models import CustomerProfile, User, UserRole, City
from app.schemas import CustomerProfileOut, CustomerProfileUpdate, ProfileImageUpdate

router = APIRouter(prefix="/customers", tags=["customers"])

@router.get("/me", response_model=CustomerProfileOut)
def get_my_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    
    if user.role != UserRole.customer:
        raise HTTPException(status_code=403, detail="forbidden")
    
    profile = db.query(CustomerProfile).options(joinedload(CustomerProfile.city_ref)).filter(CustomerProfile.user_id == user.id).first()
    
    if not profile:
        profile = CustomerProfile(user_id=user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return CustomerProfileOut(
        city=profile.city,
        city_id=profile.city_id,
        city_name=profile.city_ref.name_hu if profile.city_ref else None,
        phone=profile.phone,
        profile_image_url=profile.profile_image_url,
    )

@router.put("/me", response_model=CustomerProfileOut)
def update_my_profile(data: CustomerProfileUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user),):
    if user.role != UserRole.customer:
        raise HTTPException(status_code=403, detail="forbidden")

    profile = db.query(CustomerProfile).options(joinedload(CustomerProfile.city_ref)).filter(CustomerProfile.user_id == user.id).first()
    if not profile:
        profile = CustomerProfile(user_id=user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    payload = data.model_dump(exclude_unset=True)
    if "city_id" in payload:
        if payload["city_id"] is None:
            payload["city"] = None
        else:
            city = db.query(City).filter(City.id == payload["city_id"]).first()
            if not city:
                raise HTTPException(status_code=400, detail="invalid_city_id")
            payload["city"] = city.name_hu

    for k, v in payload.items():
        setattr(profile, k, v)
        
    db.commit()
    db.refresh(profile)
    return CustomerProfileOut(
        city=profile.city,
        city_id=profile.city_id,
        city_name=profile.city_ref.name_hu if profile.city_ref else None,
        phone=profile.phone,
        profile_image_url=profile.profile_image_url,
    )

@router.patch("/me/profile_image", response_model=CustomerProfileOut)
def update_customer_profile_image(data: ProfileImageUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != UserRole.customer:
        raise HTTPException(status_code=403, detail="forbidden")
    
    profile = db.query(CustomerProfile).filter(CustomerProfile.user_id == user.id).first()
    if not profile:
        profile = CustomerProfile(user_id = user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    profile.profile_image_url = data.profile_image_url
    db.commit()
    db.refresh(profile)
    return CustomerProfileOut(
        city=profile.city,
        city_id=profile.city_id,
        city_name=profile.city_ref.name_hu if profile.city_ref else None,
        phone=profile.phone,
        profile_image_url=profile.profile_image_url,
    )
