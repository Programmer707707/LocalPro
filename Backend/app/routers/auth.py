from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.deps import get_db
from app.models import User, UserRole, OTPPurpose
from app.schemas import (
    RegisterIn,
    LoginIn,
    TokenOut,
    UserOut,
    RegisterVerifyIn,
    ForgotPasswordRequestIn,
    ResetPasswordIn,
)
from app.security import hash_password, verify_password, create_access_token
from app.models import ProfessionalProfile, CustomerProfile
from app.otp import create_otp, send_otp_email, verify_otp

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    exists = db.query(User).filter(User.email == data.email).first()
    if exists:
        raise HTTPException(status_code=409, detail="email_already_used")
    
    role = UserRole(data.role) if data.role else UserRole.customer
    
    user = User(
        email=data.email,
        first_name=data.first_name,
        last_name=data.last_name,
        password_hash=hash_password(data.password),
        role=role,
    )
    
    db.add(user)
    db.flush()
    
    if role == UserRole.professional:
        profile = ProfessionalProfile(
            user_id=user.id,
            city="",
            service_areas="",
            years_experience=0,
        )
        db.add(profile)
    else:
        profile = CustomerProfile(user_id=user.id)
        db.add(profile)
    
    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="failed_to_create_user")
    
    return user

@router.post("/register/request-otp")
def request_register_otp(data: RegisterIn, db: Session = Depends(get_db)):
    exists = db.query(User).filter(User.email == data.email).first()
    if exists:
        raise HTTPException(status_code=409, detail="email_already_used")

    code = create_otp(db, data.email, OTPPurpose.register)
    try:
        send_otp_email(data.email, code, OTPPurpose.register)
    except Exception:
        raise HTTPException(status_code=500, detail="failed_to_send_email")

    return {"message": "OTP sent to your email."}

@router.post("/register/verify-otp", response_model=TokenOut, status_code=201)
def verify_register_otp(data: RegisterVerifyIn, db: Session = Depends(get_db)):
    exists = db.query(User).filter(User.email == data.email).first()
    if exists:
        raise HTTPException(status_code=409, detail="email_already_used")

    if not verify_otp(db, data.email, data.code, OTPPurpose.register):
        raise HTTPException(status_code=400, detail="invalid_or_expired_otp")

    role = UserRole(data.role) if data.role else UserRole.customer

    user = User(
        email=data.email,
        first_name=data.first_name,
        last_name=data.last_name,
        password_hash=hash_password(data.password),
        role=role,
    )

    db.add(user)
    db.flush()

    if role == UserRole.professional:
        db.add(ProfessionalProfile(
            user_id=user.id,
            city="",
            service_areas="",
            years_experience=0,
        ))
    else:
        db.add(CustomerProfile(user_id=user.id))

    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id), role=user.role.value)
    return TokenOut(access_token=token)


@router.post("/forgot-password/request-otp")
def request_password_reset_otp(data: ForgotPasswordRequestIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    if user and user.is_active:
        code = create_otp(db, data.email, OTPPurpose.password_reset)
        try:
            send_otp_email(data.email, code, OTPPurpose.password_reset)
        except Exception:
            raise HTTPException(status_code=500, detail="failed_to_send_email")

    return {"message": "If the email exists, a reset code has been sent."}


@router.post("/forgot-password/reset")
def reset_password(data: ResetPasswordIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="user_not_found")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="account_disabled")

    if not verify_otp(db, data.email, data.code, OTPPurpose.password_reset):
        raise HTTPException(status_code=400, detail="invalid_or_expired_otp")

    user.password_hash = hash_password(data.password)
    db.commit()

    return {"message": "Password reset successfully."}


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="invalid_credentials")
    
    if not user.is_active:
        raise HTTPException(status_code=403, detail="account_disabled")

    token = create_access_token(subject=str(user.id), role=user.role.value)
    return TokenOut(access_token=token)


@router.post("/logout")
def logout():
    return {"status": "ok"}
