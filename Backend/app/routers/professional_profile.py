from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, desc, asc
from sqlalchemy.orm import Session, joinedload
from typing import List, Annotated, Literal
from app.deps import get_db
from app.deps import get_current_user, get_optional_current_user
from app.models import ProfessionalProfile, Category, User, UserRole, Review, ProfessionalPortfolioImage, City
from app.schemas import ProfessionalProfileOut, ProfessionalProfileUpdate, ProfessionalPublicOut, ProfileImageUpdate, PortfolioImageCreate, PortfolioImageOut, UserPublicOut, RatingSummaryOut, SearchResultsOut
from app.helper.normalize_tags import normalize_tag

router = APIRouter(prefix="/professionals", tags=["professionals"])

@router.get("/", response_model=List[ProfessionalPublicOut])
def get_all_professionals(db: Annotated[Session, Depends(get_db)]):
    avg_rating = func.coalesce(func.avg(Review.rating), 0.0).label("average_rating")
    review_count = func.count(Review.id).label("review_count")
    
    query = (
        db.query(ProfessionalProfile, avg_rating, review_count)
        .join(User, User.id == ProfessionalProfile.user_id)
        .outerjoin(Review, Review.professional_user_id == ProfessionalProfile.user_id)
        .options(
            joinedload(ProfessionalProfile.user),
            joinedload(ProfessionalProfile.categories),
            joinedload(ProfessionalProfile.city_ref),
        )
        .filter(
            User.is_active == True,
            User.role == UserRole.professional,
        )
        .group_by(ProfessionalProfile.id, User.id)
    )
    professionals = query.all()
    
    return [
        {
            **profile.__dict__, 
            "user": profile.user,
            "categories": profile.categories,
            "city_id": profile.city_id,
            "city_name": profile.city_ref.name_hu if profile.city_ref else None,
            "rating": {
                "average_rating": avg,
                "review_count": count
            }
        }
        for (profile, avg, count) in professionals
    ]

@router.get("/me", response_model=ProfessionalProfileOut)
def get_my_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role.value != "professional":
        raise HTTPException(status_code=403, detail="forbidden")

    profile = db.query(ProfessionalProfile).options(joinedload(ProfessionalProfile.portfolio_images), joinedload(ProfessionalProfile.categories), joinedload(ProfessionalProfile.city_ref)).filter(ProfessionalProfile.user_id == user.id).first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="professional_profile_not_found")
    return ProfessionalProfileOut(
        city=profile.city,
        city_id=profile.city_id,
        city_name=profile.city_ref.name_hu if profile.city_ref else None,
        service_areas=profile.service_areas,
        years_experience=profile.years_experience,
        bio=profile.bio,
        starting_price=profile.starting_price,
        phone=profile.phone,
        profile_image_url=profile.profile_image_url,
        categories=profile.categories,
        view_count=profile.view_count,
        portfolio_images=profile.portfolio_images,
        revolut_tag=profile.revolut_tag,
        wise_tag=profile.wise_tag,
    )

@router.put("/me", response_model=ProfessionalProfileOut)
def upsert_my_profile(
    data: ProfessionalProfileUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if user.role.value != "professional":
        raise HTTPException(status_code=403, detail="forbidden")

    profile = db.query(ProfessionalProfile).filter(ProfessionalProfile.user_id == user.id).first()

    if not profile:
        if not data.city_id:
            raise HTTPException(status_code=400, detail="city_required_to_create_profile")

        city = db.query(City).filter(City.id == data.city_id).first()
        if not city:
            raise HTTPException(status_code=400, detail="invalid_city_id")

        profile = ProfessionalProfile(
            user_id=user.id,
            city=city.name_hu,
            city_id=data.city_id,
            service_areas=data.service_areas or "",
            years_experience=data.years_experience or 0,
            bio=data.bio,
            starting_price=data.starting_price,
            phone=data.phone,
            profile_image_url=data.profile_image_url,
            revolut_tag=normalize_tag(data.revolut_tag),
            wise_tag=normalize_tag(data.wise_tag),
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    payload = data.model_dump(exclude_unset=True)

    category_ids = payload.pop("category_ids", None)
    payload.pop("city", None)

    if "city_id" in payload:
        if payload["city_id"] is None:
            raise HTTPException(status_code=400, detail="city_required")
        city = db.query(City).filter(City.id == payload["city_id"]).first()
        if not city:
            raise HTTPException(status_code=400, detail="invalid_city_id")
        payload["city"] = city.name_hu

    if "revolut_tag" in payload:
        payload["revolut_tag"] = normalize_tag(payload["revolut_tag"])

    if "wise_tag" in payload:
        payload["wise_tag"] = normalize_tag(payload["wise_tag"])

    for k, v in payload.items():
        setattr(profile, k, v)

    if category_ids is not None:
        categories = db.query(Category).filter(Category.id.in_(category_ids)).all()
        profile.categories = categories

    db.commit()
    db.refresh(profile)
    return ProfessionalProfileOut(
        city=profile.city,
        city_id=profile.city_id,
        city_name=profile.city_ref.name_hu if profile.city_ref else None,
        service_areas=profile.service_areas,
        years_experience=profile.years_experience,
        bio=profile.bio,
        starting_price=profile.starting_price,
        phone=profile.phone,
        profile_image_url=profile.profile_image_url,
        categories=profile.categories,
        view_count=profile.view_count,
        portfolio_images=profile.portfolio_images,
        revolut_tag=profile.revolut_tag,
        wise_tag=profile.wise_tag,
    )

SortOption = Literal["rating_desc", 'reviews_desc', "price_asc", "price_desc", "newest"]

@router.get("/search", response_model=SearchResultsOut)
def search_professionals(
    db: Session = Depends(get_db),

    city_id: int | None = Query(default=None),
    category_slug: str | None = Query(default=None),
    keyword: str | None = Query(default=None),
    min_price: int | None = Query(default=None, ge=0),
    max_price: int | None = Query(default=None, ge=0),
    sort: SortOption = Query(default="rating_desc"),
    min_rating: float | None = Query(default=None, ge=0, le=5),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
):

    avg_rating = func.coalesce(func.avg(Review.rating), 0.0).label("average_rating")
    review_count = func.count(Review.id).label("review_count")

    base_query = (
        db.query(ProfessionalProfile.id)
        .join(User, User.id == ProfessionalProfile.user_id)
        .outerjoin(Review, Review.professional_user_id == ProfessionalProfile.user_id)
        .filter(
            User.is_active == True,
            User.role == UserRole.professional,
        )
        .group_by(ProfessionalProfile.id, User.id)
    )

    query = (
        db.query(ProfessionalProfile, avg_rating, review_count)
        .join(User, User.id == ProfessionalProfile.user_id)
        .outerjoin(Review, Review.professional_user_id == ProfessionalProfile.user_id)
        .options(
            joinedload(ProfessionalProfile.user),
            joinedload(ProfessionalProfile.categories),
            joinedload(ProfessionalProfile.city_ref),
        )
        .filter(
            User.is_active == True,
            User.role == UserRole.professional,
        )
        .group_by(ProfessionalProfile.id, User.id)
    )

    if city_id:
        base_query = base_query.filter(ProfessionalProfile.city_id == city_id)
        query = query.filter(ProfessionalProfile.city_id == city_id)

    if min_price is not None:
        base_query = base_query.filter(ProfessionalProfile.starting_price >= min_price)
        query = query.filter(ProfessionalProfile.starting_price >= min_price)

    if max_price is not None:
        base_query = base_query.filter(ProfessionalProfile.starting_price <= max_price)
        query = query.filter(ProfessionalProfile.starting_price <= max_price)
        
    if min_rating is not None:
        rating_filter = func.coalesce(func.avg(Review.rating), 0.0) >= min_rating
        base_query = base_query.having(rating_filter)
        query = query.having(rating_filter)
        
    if category_slug:
        base_query = base_query.filter(ProfessionalProfile.categories.any(Category.slug == category_slug))
        query = query.filter(ProfessionalProfile.categories.any(Category.slug == category_slug))
    
    if keyword and len(keyword.strip()) >= 2:
        kw = keyword.strip()
        keyword_filter = (
            User.first_name.ilike(f"%{kw}%") |
            User.last_name.ilike(f"%{kw}%") |
            ProfessionalProfile.bio.ilike(f"%{kw}%") |
            ProfessionalProfile.service_areas.ilike(f"%{kw}%") |
            ProfessionalProfile.categories.any(Category.name.ilike(f"%{kw}%"))
        )
        base_query = base_query.filter(keyword_filter)
        query = query.filter(keyword_filter)
        
    if sort == "rating_desc":
        query = query.order_by(desc(avg_rating))
    elif sort == "price_asc":
        query = query.order_by(asc(ProfessionalProfile.starting_price))
    elif sort == "reviews_desc":
        query = query.order_by(desc(review_count))
    elif sort == "price_desc":
        query = query.order_by(desc(ProfessionalProfile.starting_price))
    elif sort == "newest":
        query = query.order_by(desc(ProfessionalProfile.id))

    total_count = db.query(func.count()).select_from(base_query.subquery()).scalar() or 0

    query = query.offset((page - 1) * page_size).limit(page_size)

    results = query.all()

    items = [
        {
            "user_id": profile.user_id,
            "user": profile.user,
            "city": profile.city,
            "city_id": profile.city_id,
            "city_name": profile.city_ref.name_hu if profile.city_ref else None,
            "service_areas": profile.service_areas,
            "years_experience": profile.years_experience,
            "bio": profile.bio,
            "starting_price": profile.starting_price,
            "revolut_tag": profile.revolut_tag,
            "wise_tag": profile.wise_tag,
            "phone": profile.phone,
            "profile_image_url": profile.profile_image_url,
            "categories": profile.categories,
            "rating": {
                "average_rating": float(avg or 0.0),
                "review_count": int(count or 0),
            },
            "portfolio_images": profile.portfolio_images,
            "view_count": profile.view_count
        }
        for (profile, avg, count) in results
    ]

    return {
        "items": items,
        "total_count": total_count,
        "page": page,
        "page_size": page_size,
    }

@router.get("/public/{professional_user_id}", response_model=ProfessionalPublicOut)
def get_public_professional_profile(
    professional_user_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
):
    profile = (
        db.query(ProfessionalProfile)
        .options(joinedload(ProfessionalProfile.city_ref))
        .filter(ProfessionalProfile.user_id == professional_user_id)
        .first()
    )

    if not profile:
        raise HTTPException(status_code=404, detail="Professional not found")

    if current_user is None or current_user.id != professional_user_id:
        profile.view_count += 1
        db.commit()

    user = db.query(User).filter(User.id == professional_user_id).first()

    rating_row = (
        db.query(
            func.avg(Review.rating).label("average_rating"),
            func.count(Review.id).label("review_count"),
        )
        .filter(Review.professional_user_id == professional_user_id)
        .one()
    )

    portfolio = (
        db.query(ProfessionalPortfolioImage)
        .filter(ProfessionalPortfolioImage.professional_profile_id == profile.id)
        .order_by(ProfessionalPortfolioImage.created_at.desc())
        .all()
    )

    return ProfessionalPublicOut(
        user_id=profile.user_id,
        user=UserPublicOut.model_validate(user),
        city=profile.city,
        city_id=profile.city_id,
        city_name=profile.city_ref.name_hu if profile.city_ref else None,
        service_areas=profile.service_areas,
        years_experience=profile.years_experience,
        bio=profile.bio,
        starting_price=profile.starting_price,
        revolut_tag=profile.revolut_tag,
        wise_tag=profile.wise_tag,
        phone=profile.phone,
        profile_image_url=profile.profile_image_url,
        categories=profile.categories,
        view_count=profile.view_count,
        rating=RatingSummaryOut(
            average_rating=float(rating_row.average_rating or 0),
            review_count=rating_row.review_count,
        ),
        portfolio_images=portfolio
    )

@router.patch("/me/profile-image", response_model=ProfessionalProfileOut)
def update_professional_profile_image( data: ProfileImageUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != UserRole.professional:
        raise HTTPException(status_code=403, detail="forbidden")

    profile = db.query(ProfessionalProfile).filter(ProfessionalProfile.user_id == user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="professional_profile_not_found")

    profile.profile_image_url = data.profile_image_url
    db.commit()
    db.refresh(profile)
    return profile

@router.post("/me/portfolio", response_model=list[PortfolioImageOut])
def add_portfolio_image(data: PortfolioImageCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != UserRole.professional:
        raise HTTPException(status_code=403, detail="forbidden")
    
    profile = db.query(ProfessionalProfile).filter(ProfessionalProfile.user_id == user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="professional_profile_not_found")
    
    current_count = db.query(ProfessionalPortfolioImage).filter(ProfessionalPortfolioImage.professional_profile_id == profile.id).count()
    if current_count >= 3:
        raise HTTPException(status_code=400, detail="portfolio_limit_reached")
    
    img = ProfessionalPortfolioImage(professional_profile_id = profile.id, url = data.url)
    db.add(img)
    db.commit()
    
    portfolio = db.query(ProfessionalPortfolioImage).filter(
        ProfessionalPortfolioImage.professional_profile_id == profile.id
    ).order_by(ProfessionalPortfolioImage.id.asc()).all()
    
    return portfolio

@router.get('/me/completeness')
def get_profile_completeness(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != UserRole.professional:
        raise HTTPException(status_code=403, detail="forbidden")

    profile = db.query(ProfessionalProfile).filter(
        ProfessionalProfile.user_id == user.id
    ).first()
    if not profile:
        raise HTTPException(status_code=404, detail="profile_not_found")

    fields = {
        "first_name":       bool(user.first_name),
        "last_name":        bool(user.last_name),
        "city":             bool(profile.city_id),
        "phone":            bool(profile.phone),
        "bio":              bool(profile.bio),
        "profile_image":    bool(profile.profile_image_url),
        "categories":       bool(profile.categories),
        "portfolio_images": bool(profile.portfolio_images),
        "starting_price":   bool(profile.starting_price),
        "service_areas":    bool(profile.service_areas),
    }

    completed = [k for k, v in fields.items() if v]
    missing = [k for k, v in fields.items() if not v]
    percentage = int((len(completed) / len(fields)) * 100)

    return {
        "percentage": percentage,
        "completed": completed,
        "missing": missing,
        "is_complete": percentage == 100,
    }

@router.delete("/me/portfolio/{image_id}", status_code=204)
def delete_portfolio_image(
    image_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    image = db.query(ProfessionalPortfolioImage).filter(
        ProfessionalPortfolioImage.id == image_id,
        ProfessionalPortfolioImage.professional_profile_id == db.query(ProfessionalProfile.id)
            .filter(ProfessionalProfile.user_id == user.id)
            .scalar_subquery()
    ).first()

    if not image:
        raise HTTPException(status_code=404, detail="Image not found")

    db.delete(image)
    db.commit()
