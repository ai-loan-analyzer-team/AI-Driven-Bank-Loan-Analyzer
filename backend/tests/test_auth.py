import asyncio
from datetime import datetime, timedelta, timezone

import httpx
import pytest

from backend.app.main import app
from backend.app.db.session import get_db
from backend.app.core.dependencies import get_current_user
from backend.app.services import auth_service, staff_service, role_service


class FakeResult:
    def __init__(self, row=None, rowcount=1, value=None):
        self.row = row
        self.rowcount = rowcount
        self.value = value

    def mappings(self):
        return self

    def first(self):
        return self.row

    def scalar(self):
        return self.value


class FakeDB:
    def __init__(self, results):
        self.results = results
        self.calls = []
        self.committed = False

    def execute(self, query, params=None):
        self.calls.append(params or {})
        return self.results.pop(0)

    def commit(self):
        self.committed = True


@pytest.fixture(autouse=True)
def reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def test_TID1_successful_login(monkeypatch):
    user = {
        "id": 1,
        "role_id": 2,
        "full_name": "Test User",
        "email": "test@example.com",
        "password_hash": "hashed_password",
        "is_active": True,
        "failed_login_attempts": 0,
        "locked_until": None
    }

    db = FakeDB([
    FakeResult(row=user),
    FakeResult(),
    FakeResult(),
    FakeResult()
])

    monkeypatch.setattr(auth_service, "verify_password", lambda p, h: True)
    monkeypatch.setattr(auth_service, "create_access_token", lambda uid: "test_token")

    result, error = auth_service.login_user(
        db, "test@example.com", "Password123"
    )

    assert error is None
    assert result["access_token"] == "test_token"
    assert result["token_type"] == "bearer"
    assert db.committed is True
    assert len(db.calls) == 4

    # Verify successful login activity
    assert db.calls[3]["user_id"] == 1
    assert db.calls[3]["action"] == "LOGIN"
    assert db.calls[3]["object_type"] == "USER"
    assert db.calls[3]["object_id"] == 1


def test_TID2_invalid_password_increases_attempts(monkeypatch):
    user = {
        "id": 1,
        "role_id": 2,
        "full_name": "Test User",
        "email": "test@example.com",
        "password_hash": "hashed_password",
        "is_active": True,
        "failed_login_attempts": 0,
        "locked_until": None
    }

    db = FakeDB([FakeResult(row=user), FakeResult()])

    monkeypatch.setattr(auth_service, "verify_password", lambda p, h: False)

    result, error = auth_service.login_user(
        db, "test@example.com", "WrongPassword"
    )

    assert result is None
    assert error == "Invalid email or password"
    assert db.calls[1]["attempts"] == 1
    assert db.committed is True


def test_TID3_five_failed_attempts_lock_account(monkeypatch):
    user = {
        "id": 1,
        "role_id": 2,
        "full_name": "Test User",
        "email": "test@example.com",
        "password_hash": "hashed_password",
        "is_active": True,
        "failed_login_attempts": 4,
        "locked_until": None
    }

    db = FakeDB([FakeResult(row=user), FakeResult()])

    monkeypatch.setattr(auth_service, "verify_password", lambda p, h: False)

    result, error = auth_service.login_user(
        db, "test@example.com", "WrongPassword"
    )

    assert result is None
    assert error == "Invalid email or password"
    assert db.calls[1]["user_id"] == 1
    assert db.calls[1]["locked_until"] > datetime.now(timezone.utc)
    assert db.committed is True

    locked_user = dict(user)
    locked_user["failed_login_attempts"] = 5
    locked_user["locked_until"] = datetime.now(timezone.utc) + timedelta(minutes=15)

    locked_db = FakeDB([FakeResult(row=locked_user)])

    result, error = auth_service.login_user(
        locked_db, "test@example.com", "CorrectPassword"
    )

    assert result is None
    assert error == "Account is temporarily locked"


def test_TID4_logout_revokes_session():
    from backend.app.api.auth import router

    db = FakeDB([FakeResult(rowcount=1)])

    app.dependency_overrides[get_current_user] = lambda: 1
    app.dependency_overrides[get_db] = lambda: db

    async def make_request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.post(
                "/api/auth/logout",
                headers={"Authorization": "Bearer test_token"}
            )

    response = asyncio.run(make_request())

    assert response.status_code == 200
    assert response.json()["message"] == "Logout successful"
    assert db.committed is True


def test_TID5_staff_deactivation_and_reactivation():
    db = FakeDB([
        FakeResult(row=(1,)),
        FakeResult(),
        FakeResult(),
        FakeResult(row=(1,)),
        FakeResult()
    ])

    success, message = staff_service.change_staff_status(db, 1, False)

    assert success is True
    assert message == "Staff account status updated successfully"
    assert db.calls[1]["is_active"] is False

    success, message = staff_service.change_staff_status(db, 1, True)

    assert success is True
    assert db.calls[4]["is_active"] is True
    assert db.committed is True


def test_TID6_inactive_user_cannot_login_and_permissions_are_checked(monkeypatch):
    inactive_user = {
        "id": 1,
        "role_id": 2,
        "full_name": "Inactive User",
        "email": "inactive@example.com",
        "password_hash": "hashed_password",
        "is_active": False,
        "failed_login_attempts": 0,
        "locked_until": None
    }

    db = FakeDB([FakeResult(row=inactive_user)])

    result, error = auth_service.login_user(
        db, "inactive@example.com", "Password123"
    )

    assert result is None
    assert error == "Account is inactive"
    assert db.committed is False

    permission_db = FakeDB([
        FakeResult(value=True),
        FakeResult(value=False)
    ])

    officer_permission = role_service.has_permission(
        permission_db, 10, "view_loan_applications"
    )

    admin_permission = role_service.has_permission(
        permission_db, 20, "manage_roles"
    )

    assert officer_permission is True
    assert admin_permission is False

