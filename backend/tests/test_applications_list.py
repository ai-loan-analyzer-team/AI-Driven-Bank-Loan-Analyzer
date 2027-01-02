import asyncio
from datetime import date, datetime, timezone
from decimal import Decimal
from unittest.mock import Mock

import httpx
import pytest

from backend.app.main import app
from backend.app.core.dependencies import get_current_user, get_db
from backend.app.api import applications
from backend.app.services import application_service


class FakeResult:
    def __init__(self, rows=None):
        self.rows = rows if rows is not None else []

    def mappings(self):
        return self

    def all(self):
        return self.rows


class FakeDB:
    def __init__(self, rows=None):
        self.rows = rows if rows is not None else []
        self.executed_query = None
        self.executed_params = None

    def execute(self, query, params=None):
        self.executed_query = str(query)
        self.executed_params = params or {}
        return FakeResult(self.rows)


@pytest.fixture(autouse=True)
def reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def sample_application_list_row(
    app_id=1,
    application_number="APP-20261231-ABCD1234EF567890",
    applicant_full_name="Ali Khan",
    applicant_cnic="3520212345671",
    loan_type="home_purchase",
    application_status="draft",
    current_stage="draft",
):
    now = datetime.now(timezone.utc)
    return {
        "id": app_id,
        "application_number": application_number,
        "applicant_full_name": applicant_full_name,
        "applicant_cnic": applicant_cnic,
        "applicant_date_of_birth": date(1995, 5, 10),
        "applicant_email": "ali@example.com",
        "applicant_phone": "03001234567",
        "applicant_address": "Lahore, Pakistan",
        "applicant_employment_status": "Salaried",
        "applicant_occupation": None,
        "applicant_employer_name": "ABC Company",
        "applicant_designation": "Software Engineer",
        "applicant_monthly_income": Decimal("150000.00"),
        "applicant_existing_loan_details": "No existing loans",
        "applicant_monthly_installments": Decimal("0.00"),
        "loan_type": loan_type,
        "loan_purpose": "Purchase a residential home",
        "requested_amount": Decimal("5000000.00"),
        "loan_term_months": 120,
        "application_status": application_status,
        "current_stage": current_stage,
        "submitted_at": None,
        "created_at": now,
        "updated_at": now,
        "guarantor_full_name": "Ahmed Khan",
        "guarantor_cnic": "3520212345672",
        "guarantor_date_of_birth": date(1990, 8, 15),
        "guarantor_phone": "03001234568",
        "guarantor_email": "ahmed@example.com",
        "guarantor_address": "Lahore, Pakistan",
        "guarantor_employer_name": "XYZ Company",
        "guarantor_designation": "Business Manager",
        "guarantor_employment_type": "Business Owner",
        "guarantor_monthly_income": Decimal("200000.00"),
        "guarantor_existing_loan_details": "No existing loans",
        "guarantor_monthly_installments": Decimal("0.00"),
    }


def request_list(monkeypatch, params=None, has_permission=True, service_return=None):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: has_permission,
    )

    service_mock = Mock(
        return_value=service_return if service_return is not None else [sample_application_list_row()]
    )
    monkeypatch.setattr(applications, "get_applications", service_mock)

    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get("/api/applications/", params=params)

    return asyncio.run(do_request()), service_mock


def request_details(monkeypatch, app_id="1", has_permission=True, service_return=None):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: has_permission,
    )

    service_mock = Mock(return_value=service_return)
    monkeypatch.setattr(applications, "get_application_by_id", service_mock)

    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get(f"/api/applications/{app_id}")

    return asyncio.run(do_request()), service_mock


# ---------- Service tests: get_applications ----------


def test_service_get_applications_no_filters():
    db = FakeDB([sample_application_list_row()])

    rows = application_service.get_applications(db)

    assert len(rows) == 1
    assert rows[0]["application_number"] == "APP-20261231-ABCD1234EF567890"
    assert "WHERE" not in db.executed_query
    assert "ORDER BY la.created_at DESC, la.id DESC" in db.executed_query
    assert db.executed_params == {}


def test_service_get_applications_search_by_application_number():
    db = FakeDB([sample_application_list_row()])

    application_service.get_applications(db, search="APP-20261231")

    assert "WHERE (" in db.executed_query
    assert "la.application_number ILIKE :search_pattern" in db.executed_query
    assert "la.applicant_full_name ILIKE :search_pattern" in db.executed_query
    assert "la.applicant_cnic ILIKE :search_pattern" in db.executed_query
    assert db.executed_params["search_pattern"] == "%APP-20261231%"


def test_service_get_applications_search_by_name():
    db = FakeDB([sample_application_list_row()])

    application_service.get_applications(db, search="  Ali Khan  ")

    assert db.executed_params["search_pattern"] == "%Ali Khan%"
    assert "cnic_pattern" not in db.executed_params


def test_service_get_applications_search_by_unformatted_cnic():
    db = FakeDB([sample_application_list_row()])

    application_service.get_applications(db, search="3520212345671")

    assert db.executed_params["search_pattern"] == "%3520212345671%"
    assert "cnic_pattern" not in db.executed_params


def test_service_get_applications_search_by_formatted_cnic_normalizes_hyphens():
    db = FakeDB([sample_application_list_row()])

    application_service.get_applications(db, search="35202-1234567-1")

    assert "la.applicant_cnic ILIKE :cnic_pattern" in db.executed_query
    assert db.executed_params["search_pattern"] == "%35202-1234567-1%"
    assert db.executed_params["cnic_pattern"] == "%3520212345671%"


def test_service_get_applications_ignores_blank_search():
    db = FakeDB([sample_application_list_row()])

    application_service.get_applications(db, search="   ")

    assert "WHERE" not in db.executed_query
    assert db.executed_params == {}


@pytest.mark.parametrize(
    "loan_type",
    [
        "home_purchase",
        "house_construction",
        "car",
        "personal",
        "startup_business",
    ],
)
def test_service_filter_by_each_loan_type(loan_type):
    db = FakeDB([sample_application_list_row(loan_type=loan_type)])

    application_service.get_applications(db, loan_type=loan_type)

    assert "la.loan_type = :loan_type" in db.executed_query
    assert db.executed_params["loan_type"] == loan_type


@pytest.mark.parametrize(
    "status",
    ["draft", "submitted", "under_review", "approved", "rejected", "withdrawn"],
)
def test_service_filter_by_each_application_status(status):
    db = FakeDB([sample_application_list_row(application_status=status)])

    application_service.get_applications(db, application_status=status)

    assert "la.application_status = :application_status" in db.executed_query
    assert db.executed_params["application_status"] == status


def test_service_combined_search_and_filters():
    db = FakeDB([sample_application_list_row()])

    application_service.get_applications(
        db,
        search="Ali",
        loan_type="house_construction",
        application_status="under_review",
    )

    assert "WHERE (" in db.executed_query
    assert ") AND la.loan_type = :loan_type" in db.executed_query
    assert "AND la.application_status = :application_status" in db.executed_query
    assert db.executed_params["search_pattern"] == "%Ali%"
    assert db.executed_params["loan_type"] == "house_construction"
    assert db.executed_params["application_status"] == "under_review"


def test_service_get_applications_returns_empty_list():
    db = FakeDB([])

    assert application_service.get_applications(db, search="NoMatch") == []


# ---------- API tests: GET /api/applications/ ----------


def test_api_list_all_applications(monkeypatch):
    response, service_mock = request_list(monkeypatch)

    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["application_number"] == "APP-20261231-ABCD1234EF567890"
    assert data[0]["loan_type"] == "home_purchase"
    assert data[0]["current_stage"] == "draft"
    assert data[0]["guarantor_full_name"] == "Ahmed Khan"

    service_mock.assert_called_once()
    assert service_mock.call_args.kwargs["search"] is None
    assert service_mock.call_args.kwargs["loan_type"] is None
    assert service_mock.call_args.kwargs["application_status"] is None


def test_api_list_with_search_and_filters(monkeypatch):
    response, service_mock = request_list(
        monkeypatch,
        params={
            "search": "  35202-1234567-1  ",
            "loan_type": "house_construction",
            "status": "under_review",
        },
    )

    assert response.status_code == 200
    service_mock.assert_called_once()
    assert service_mock.call_args.kwargs["search"] == "35202-1234567-1"
    assert service_mock.call_args.kwargs["loan_type"] == "house_construction"
    assert service_mock.call_args.kwargs["application_status"] == "under_review"


def test_api_list_whitespace_search_passed_as_none(monkeypatch):
    response, service_mock = request_list(
        monkeypatch,
        params={"search": "   "},
    )

    assert response.status_code == 200
    assert service_mock.call_args.kwargs["search"] is None


@pytest.mark.parametrize(
    "loan_type",
    ["home_purchase", "house_construction", "car", "personal", "startup_business"],
)
def test_api_list_accepts_all_five_loan_types(monkeypatch, loan_type):
    response, service_mock = request_list(
        monkeypatch,
        params={"loan_type": loan_type},
        service_return=[sample_application_list_row(loan_type=loan_type)],
    )

    assert response.status_code == 200
    assert service_mock.call_args.kwargs["loan_type"] == loan_type


@pytest.mark.parametrize("bad_loan_type", ["house", "business", "education"])
def test_api_list_rejects_invalid_loan_type_422(monkeypatch, bad_loan_type):
    response, service_mock = request_list(
        monkeypatch,
        params={"loan_type": bad_loan_type},
    )

    assert response.status_code == 422
    service_mock.assert_not_called()


@pytest.mark.parametrize("bad_status", ["pending", "decided", "invalid_status"])
def test_api_list_rejects_invalid_status_422(monkeypatch, bad_status):
    response, service_mock = request_list(
        monkeypatch,
        params={"status": bad_status},
    )

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_api_list_rejects_empty_search_422(monkeypatch):
    response, service_mock = request_list(monkeypatch, params={"search": ""})

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_api_list_rejects_too_long_search_422(monkeypatch):
    response, service_mock = request_list(
        monkeypatch,
        params={"search": "a" * 151},
    )

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_api_list_forbidden_returns_403(monkeypatch):
    response, service_mock = request_list(monkeypatch, has_permission=False)

    assert response.status_code == 403
    assert response.json()["detail"] == (
        "You do not have permission to perform this action"
    )
    service_mock.assert_not_called()


def test_api_list_unauthorized_returns_401():
    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get(
                "/api/applications/",
                headers={"Authorization": "Bearer invalid_token"},
            )

    response = asyncio.run(do_request())
    assert response.status_code == 401


def test_api_list_database_error_returns_500(monkeypatch):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: True,
    )
    monkeypatch.setattr(
        applications,
        "get_applications",
        Mock(side_effect=RuntimeError("Simulated database error")),
    )

    async def do_request():
        transport = httpx.ASGITransport(
            app=app, raise_app_exceptions=False
        )
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get("/api/applications/")

    response = asyncio.run(do_request())
    assert response.status_code == 500


# ---------- API tests: GET /api/applications/{application_id} ----------


def test_api_get_application_by_id_success(monkeypatch):
    response, service_mock = request_details(
        monkeypatch,
        app_id="1",
        service_return=sample_application_list_row(),
    )

    assert response.status_code == 200
    assert response.json()["id"] == 1
    service_mock.assert_called_once()


def test_api_get_application_by_id_not_found_404(monkeypatch):
    response, _ = request_details(monkeypatch, app_id="99999", service_return=None)

    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"


def test_api_get_application_by_id_invalid_id_422(monkeypatch):
    response, service_mock = request_details(monkeypatch, app_id="not-an-id")

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_api_get_application_by_id_forbidden_403(monkeypatch):
    response, service_mock = request_details(
        monkeypatch, app_id="1", has_permission=False
    )

    assert response.status_code == 403
    service_mock.assert_not_called()


def test_api_get_application_by_id_unauthorized_401():
    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get(
                "/api/applications/1",
                headers={"Authorization": "Bearer invalid_token"},
            )

    response = asyncio.run(do_request())
    assert response.status_code == 401
