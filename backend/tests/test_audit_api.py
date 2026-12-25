
import asyncio
from datetime import datetime, timezone
from unittest.mock import Mock

import httpx
import pytest

from backend.app.main import app
from backend.app.core.dependencies import get_current_user, get_db
from backend.app.api import audit


@pytest.fixture(autouse=True)
def reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def sample_records():
    return [
        {
            "id": 1,
            "user_id": 13,
            "action": "LOGIN",
            "object_type": "USER",
            "object_id": 13,
            "created_at": datetime(
                2026, 12, 25, 14, 30, tzinfo=timezone.utc
            ),
        }
    ]


def make_request(monkeypatch, params=None):
    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    from backend.app.core import dependencies

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: True
    )

    service_mock = Mock(return_value=sample_records())

    monkeypatch.setattr(
        audit,
        "get_activity_records",
        service_mock
    )

    async def request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.get(
                "/api/audit-records/",
                params=params
            )

    return asyncio.run(request()), service_mock


def test_get_all_audit_records(monkeypatch):
    response, service_mock = make_request(monkeypatch)

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["action"] == "LOGIN"

    service_mock.assert_called_once()

    assert service_mock.call_args.kwargs["user_id"] is None
    assert service_mock.call_args.kwargs["action"] is None
    assert service_mock.call_args.kwargs["start_date"] is None
    assert service_mock.call_args.kwargs["end_date"] is None


def test_filter_audit_records_by_user_id(monkeypatch):
    response, service_mock = make_request(
        monkeypatch, {"user_id": 13}
    )

    assert response.status_code == 200

    service_mock.assert_called_once()
    assert service_mock.call_args.kwargs["user_id"] == 13


def test_filter_audit_records_by_action(monkeypatch):
    response, service_mock = make_request(
        monkeypatch, {"action": "LOGIN"}
    )

    assert response.status_code == 200

    service_mock.assert_called_once()
    assert service_mock.call_args.kwargs["action"] == "LOGIN"


def test_filter_audit_records_by_date(monkeypatch):
    response, service_mock = make_request(
        monkeypatch,
        {
            "start_date": "2026-12-01",
            "end_date": "2026-12-25"
        }
    )

    assert response.status_code == 200

    service_mock.assert_called_once()
    assert str(service_mock.call_args.kwargs["start_date"]) == "2026-12-01"
    assert str(service_mock.call_args.kwargs["end_date"]) == "2026-12-25"


def test_filter_audit_records_with_combined_filters(monkeypatch):
    response, service_mock = make_request(
        monkeypatch,
        {
            "user_id": 13,
            "action": "LOGIN",
            "start_date": "2026-12-01",
            "end_date": "2026-12-25"
        }
    )

    assert response.status_code == 200

    service_mock.assert_called_once()
    kwargs = service_mock.call_args.kwargs

    assert kwargs["user_id"] == 13
    assert kwargs["action"] == "LOGIN"
    assert str(kwargs["start_date"]) == "2026-12-01"
    assert str(kwargs["end_date"]) == "2026-12-25"


def test_invalid_date_range_returns_400(monkeypatch):
    response, service_mock = make_request(
        monkeypatch,
        {
            "start_date": "2026-12-26",
            "end_date": "2026-12-25"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "start_date must be on or before end_date"
    )
    service_mock.assert_not_called()


def test_invalid_user_id_returns_422(monkeypatch):
    response, service_mock = make_request(
        monkeypatch, {"user_id": 0}
    )

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_invalid_date_format_returns_422(monkeypatch):
    response, service_mock = make_request(
        monkeypatch, {"start_date": "not-a-date"}
    )

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_invalid_token_returns_401():
    async def request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.get(
                "/api/audit-records/",
                headers={"Authorization": "Bearer invalid_token"}
            )

    response = asyncio.run(request())

    assert response.status_code == 401


def test_user_without_permission_returns_403(monkeypatch):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: False
    )

    async def request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.get("/api/audit-records/")

    response = asyncio.run(request())

    assert response.status_code == 403
    assert response.json()["detail"] == (
        "You do not have permission to perform this action"
    )
