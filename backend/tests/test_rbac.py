
import asyncio

import httpx
import pytest

from backend.app.main import app
from backend.app.core.dependencies import get_current_user, get_db


@pytest.fixture(autouse=True)
def reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def test_invalid_token_returns_401():
    async def make_request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.get(
                "/api/staff/",
                headers={"Authorization": "Bearer invalid_token"}
            )

    response = asyncio.run(make_request())

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired token"


def test_user_without_permission_returns_403(monkeypatch):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 1
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: False
    )

    async def make_request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.get("/api/staff/")

    response = asyncio.run(make_request())

    assert response.status_code == 403
    assert response.json()["detail"] == (
        "You do not have permission to perform this action"
    )
