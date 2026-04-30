import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.config import settings

SMTP_HOST = settings.SMTP_HOST
SMTP_PORT = settings.SMTP_PORT
SMTP_USER = settings.GMAIL_USER
SMTP_PASS = settings.GMAIL_APP_PASSWORD

def send_contact_email(full_name: str, message: str, user_email: str) -> None:
    recipient = settings.ADMIN_CONTACT_EMAIL or SMTP_USER
    
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"LocalPro contact request from {full_name}"
    msg["From"] = SMTP_USER
    msg["To"] = recipient

    html = f"""
    <html>
      <body>
        <h2>New LocalPro contact request</h2>
        <p><strong>Full name:</strong> {full_name}</p>
        <p><strong>Email:</strong> {user_email}</p>
        <p><strong>Message:</strong></p>
        <div style="white-space:pre-wrap;line-height:1.6">{message}</div>
      </body>
    </html>
    """

    text = (
        "New LocalPro contact request\n\n"
        f"Full name: {full_name}\n\n"
        "Message:\n"
        f"{message}\n"
    )

    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=20) as server:
        server.starttls()
        server.login(SMTP_USER, SMTP_PASS)
        server.sendmail(SMTP_USER, [recipient], msg.as_string())
