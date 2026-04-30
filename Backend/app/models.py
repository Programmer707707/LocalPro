import enum
from sqlalchemy import String, Enum, Table, Column, Text, ForeignKey, Integer, Boolean, DateTime, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base
from datetime import datetime

class UserRole(str, enum.Enum):
    customer = "customer"
    professional = "professional"
    admin = "admin"

class OTPPurpose(str, enum.Enum):
    register = "register"
    password_reset = "password_reset"

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True, nullable=False)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(Enum(UserRole, name="user_role"), nullable=False, default=UserRole.customer)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    
    customer_profile = relationship(
        "CustomerProfile",
        back_populates="user",
        uselist=False
    )

    professional_profile = relationship(
        "ProfessionalProfile",
        back_populates="user",
        uselist=False
    )
    
class Category(Base):
    __tablename__ = "categories"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    slug: Mapped[str] = mapped_column(String(140), nullable=False, unique=True, index=True)
    suggestions: Mapped[str] = mapped_column(Text, nullable=False, server_default="")

class City(Base):
    __tablename__ = "cities"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name_hu: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    name_en: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    country_code: Mapped[str] = mapped_column(String(2), nullable=False, server_default="HU")
    place_id: Mapped[str | None] = mapped_column(String(200), nullable=True, unique=True)
    
professional_profile_categories = Table(
    "professional_profile_categories",
    Base.metadata,
    Column("professional_profile_id", ForeignKey("professional_profiles.id"), primary_key=True),
    Column("category_id", ForeignKey("categories.id"), primary_key=True),
)

class CustomerProfile(Base):
    __tablename__ = "customer_profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)

    city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    city_id: Mapped[int | None] = mapped_column(ForeignKey("cities.id"), nullable=True, index=True)
    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    profile_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    user = relationship("User", back_populates="customer_profile")
    city_ref = relationship("City")

class ProfessionalProfile(Base):
    __tablename__ = "professional_profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)

    city: Mapped[str] = mapped_column(String(120), nullable=False)
    city_id: Mapped[int | None] = mapped_column(ForeignKey("cities.id"), nullable=True, index=True)
    service_areas: Mapped[str] = mapped_column(Text, nullable=False, default="")

    years_experience: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)

    starting_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    revolut_tag: Mapped[str | None] = mapped_column(String(100), nullable=True)
    wise_tag: Mapped[str | None] = mapped_column(String(100), nullable=True)

    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    profile_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    view_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")

    user = relationship("User", back_populates="professional_profile")
    city_ref = relationship("City")
    categories = relationship("Category", secondary=professional_profile_categories, lazy="joined")
    portfolio_images = relationship("ProfessionalPortfolioImage", back_populates="professional_profile", cascade="all, delete-orphan")

class Review(Base):
    __tablename__ = "reviews"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    
    professional_user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    customer_user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    comment: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "professional_user_id",
            "customer_user_id",
            name="unique_customer_review"
        ),
    )
    
class ProfessionalPortfolioImage(Base):
    __tablename__ = "professional_portfolio_images"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    professional_profile_id: Mapped[int] = mapped_column(ForeignKey("professional_profiles.id"), index=True, nullable=False)
    url: Mapped[str] = mapped_column(String(600), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    professional_profile = relationship("ProfessionalProfile", back_populates="portfolio_images")

class Favorite(Base):
    __tablename__ = "favorites"
    __table_args__ = (
        UniqueConstraint("customer_user_id", "professional_user_id", name="uq_customer_professional"),
        )
    
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    professional_user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    professional = relationship("User", foreign_keys=[professional_user_id])

class ReportReason(str, enum.Enum):
    spam = "spam"
    fake = "fake"
    inappropriate = "inappropriate"
    offensive = "offensive"
    other = "other"
    
class ReportStatus(str, enum.Enum):
    pending = "pending"
    reviewed = "reviewed"
    dismissed = "dismissed"
    
class Report(Base):
    __tablename__ = "reports"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    reporter_user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    reason: Mapped[ReportReason] = mapped_column(Enum(ReportReason, name="report_reason"), nullable=False)
    status: Mapped[ReportStatus] = mapped_column(Enum(ReportStatus, name="report_status"), nullable=False, server_default=ReportStatus.pending)
    comment: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    reported_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    reported_review_id: Mapped[int | None] = mapped_column(ForeignKey("reviews.id"), nullable=True, index=True)

    __table_args__ = (
        UniqueConstraint("reporter_user_id", "reported_user_id", name="uq_report_profile"),
        UniqueConstraint("reporter_user_id", "reported_review_id", name="uq_report_review"),
    )
    
class OTPCode(Base):
    __tablename__ = "otp_codes"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String, nullable=False, index=True)
    purpose: Mapped[OTPPurpose] = mapped_column(
        Enum(OTPPurpose, name="otp_purpose"),
        nullable=False,
        default=OTPPurpose.register,
        server_default=OTPPurpose.register.value,
    )
    code: Mapped[str] = mapped_column(String(6), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    is_used: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
