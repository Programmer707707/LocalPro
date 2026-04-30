def get_user_id(client, headers):
    return client.get("/users/me", headers=headers).json()["id"]

def register_and_login_professional(client, email):
    payload = {
        "email": email,
        "first_name": "Alex",
        "last_name": "Pro",
        "password": "Test@1234",
        "role": "professional",
    }
    client.post("/auth/register", json=payload)
    response = client.post("/auth/login", json={
        "email": payload["email"],
        "password": payload["password"],
    })
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_add_favorite_success(client, customer_headers, professional_headers):
    professional_id = get_user_id(client, professional_headers)
    response = client.post(
        f"/favorites/{professional_id}",
        headers=customer_headers
    )
    assert response.status_code == 201

def test_add_duplicate_favorite(client, customer_headers, professional_headers):
    professional_id = get_user_id(client, professional_headers)
    client.post(f"/favorites/{professional_id}", headers=customer_headers)
    response = client.post(f"/favorites/{professional_id}", headers=customer_headers)
    assert response.status_code == 400
    assert response.json()["detail"] == "already_in_favorites"

def test_cannot_favorite_yourself(client, professional_headers):
    professional_id = get_user_id(client, professional_headers)
    response = client.post(
        f"/favorites/{professional_id}",
        headers=professional_headers
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "cannot_favorite_yourself"

def test_professional_can_favorite_another_professional(client, professional_headers):
    other_professional_headers = register_and_login_professional(client, "other-pro@test.com")
    other_professional_id = get_user_id(client, other_professional_headers)

    response = client.post(
        f"/favorites/{other_professional_id}",
        headers=professional_headers
    )

    assert response.status_code == 201

def test_add_favorite_nonexistent_professional(client, customer_headers):
    response = client.post("/favorites/99999", headers=customer_headers)
    assert response.status_code == 404

def test_remove_favorite_success(client, customer_headers, professional_headers):
    professional_id = get_user_id(client, professional_headers)
    client.post(f"/favorites/{professional_id}", headers=customer_headers)
    response = client.delete(
        f"/favorites/{professional_id}",
        headers=customer_headers
    )
    assert response.status_code == 204
