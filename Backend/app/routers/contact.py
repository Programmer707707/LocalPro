import logging
from fastapi import APIRouter, Depends, HTTPException
from app.contact_email import send_contact_email
from app.deps import get_optional_current_user
from app.models import User
from app.schemas import ContactMessageCreate, MessageOut

router = APIRouter(prefix="/contact", tags=["contact"])
logger = logging.getLogger(__name__)

@router.post("", response_model=MessageOut, status_code=201)
def submit_contact_message(
    data: ContactMessageCreate,
    current_user: User | None = Depends(get_optional_current_user),
):
    try:
        send_contact_email(
            full_name=data.full_name.strip(),
            message=data.message.strip(),
            user_email=current_user.email if current_user else None,
        )
    except Exception:
        logger.exception("Failed to send contact message")
        raise HTTPException(status_code=500, detail="failed_to_send_contact_message")

    return {"message": "contact_message_sent"}
