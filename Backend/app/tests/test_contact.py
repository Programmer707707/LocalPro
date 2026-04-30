import app.routers.contact as contact_router


def test_submit_contact_message_success(client, monkeypatch):
    captured: dict[str, str] = {}

    def fake_send_contact_email(full_name: str, message: str, user_email: str | None = None):
        captured["full_name"] = full_name
        captured["message"] = message
        captured["user_email"] = user_email or ""

    monkeypatch.setattr(contact_router, "send_contact_email", fake_send_contact_email)

    response = client.post(
        "/contact",
        json={"full_name": "John Doe", "message": "I need help with my account settings."},
    )

    assert response.status_code == 201
    assert response.json() == {"message": "contact_message_sent"}
    assert captured == {
        "full_name": "John Doe",
        "message": "I need help with my account settings.",
        "user_email": "",
    }

def test_submit_contact_message_failure(client, monkeypatch):
    def fake_send_contact_email(full_name: str, message: str, user_email: str | None = None):
        raise RuntimeError("smtp failed")

    monkeypatch.setattr(contact_router, "send_contact_email", fake_send_contact_email)

    response = client.post(
        "/contact",
        json={"full_name": "John Doe", "message": "I need help with my account settings."},
    )

    assert response.status_code == 500
    assert response.json() == {"detail": "failed_to_send_contact_message"}

def test_submit_contact_message_includes_logged_in_user_email(client, monkeypatch, registered_customer):
    captured: dict[str, str] = {}

    def fake_send_contact_email(full_name: str, message: str, user_email: str | None = None):
        captured["full_name"] = full_name
        captured["message"] = message
        captured["user_email"] = user_email or ""

    monkeypatch.setattr(contact_router, "send_contact_email", fake_send_contact_email)

    response = client.post(
        "/contact",
        json={"full_name": "John Doe", "message": "I need help with my account settings."},
        headers={"Authorization": f"Bearer {registered_customer['token']}"},
    )

    assert response.status_code == 201
    assert captured == {
        "full_name": "John Doe",
        "message": "I need help with my account settings.",
        "user_email": registered_customer["data"]["email"],
    }
