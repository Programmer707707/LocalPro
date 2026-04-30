def test_get_my_profile_success(client, professional_headers):
    response = client.get("/professionals/me", headers=professional_headers)
    assert response.status_code == 200
    data = response.json()
    assert "city" in data
    assert "categories" in data
    assert "portfolio_images" in data

def test_get_my_profile_unauthenticated(client):
    response = client.get("/professionals/me")
    assert response.status_code == 401

def test_update_profile_success(client, professional_headers, test_city):
    response = client.put("/professionals/me", headers=professional_headers, json={
        "city_id": test_city.id,
        "bio": "Experienced plumber",
        "years_experience": 5,
        "starting_price": 5000,
        "phone": "+36201234567",
        "service_areas": "district v, district vi",
        "category_ids": []
    })
    assert response.status_code == 200
    data = response.json()
    assert data["city_id"] == test_city.id
    assert data["bio"] == "Experienced plumber"
    assert data["years_experience"] == 5

def test_get_public_profile_success(client, professional_headers):
    me_response = client.get("/users/me", headers=professional_headers)
    professional_id = me_response.json()["id"]

    response = client.get(f"/professionals/public/{professional_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["user_id"] == professional_id
    assert "rating" in data
    assert "portfolio_images" in data
    assert "categories" in data

def test_get_public_profile_not_found(client):
    response = client.get("/professionals/public/99999")
    assert response.status_code == 404

def test_search_professionals_by_city(client, professional_headers, test_city):
    client.put("/professionals/me", headers=professional_headers, json={
        "city_id": test_city.id,
        "years_experience": 1,
        "service_areas": "",
        "category_ids": []
    })
    response = client.get(f"/professionals/search?city_id={test_city.id}")
    assert response.status_code == 200
    payload = response.json()
    results = payload["items"]
    assert len(results) > 0
    assert all(r["city_id"] == test_city.id for r in results)

def test_search_professionals_by_category(client, professional_headers, test_category, test_city):
    client.put("/professionals/me", headers=professional_headers, json={
        "city_id": test_city.id,
        "years_experience": 1,
        "service_areas": "",
        "category_ids": [test_category.id]
    })
    response = client.get(f"/professionals/search?category_slug={test_category.slug}")
    assert response.status_code == 200
    results = response.json()
    assert len(results) > 0
