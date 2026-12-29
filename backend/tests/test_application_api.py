
import asyncio
from datetime import date, datetime, timezone
from decimal import Decimal
from unittest.mock import Mock

import httpx
import pytest

from backend.app.main import app
from backend.app.core.dependencies import get_current_user, get_db
from backend.app.api import applications


@pytest.fixture(autouse=True)
def reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def sample_application():
    return {
        "id": 1,
        "application_number": "APP-20261227-ABCD1234",
        "applicant_full_name": "Ali Khan",
        "applicant_cnic": "3520212345671",
        "applicant_date_of_birth": date(1995, 5, 10),
        "applicant_email": "ali@example.com",
        "applicant_phone": "03001234567",
        "applicant_address": "Lahore, Pakistan",
        "applicant_employment_status": "Employed",
        "applicant_occupation": "Engineer",
        "applicant_employer_name": "ABC Company",
        "applicant_monthly_income": Decimal("150000.00"),
        "loan_type": "car",
        "loan_purpose": "Purchase of a personal vehicle",
        "requested_amount": Decimal("2500000.00"),
        "loan_term_months": 60,
        "application_status": "draft",
        "current_stage": "application_submission",
        "submitted_at": None,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }



def valid_application_payload():
    return {
        "applicant_full_name": "Ali Khan",
        "applicant_cnic": "3520212345671",
        "applicant_date_of_birth": "1995-05-10",
        "applicant_email": "ali@example.com",
        "applicant_phone": "03001234567",
        "applicant_address": "Lahore, Pakistan",
        "applicant_employment_status": "Salaried",
        "applicant_employer_name": "ABC Company",
        "applicant_designation": "Software Engineer",
        "applicant_monthly_income": 150000,
        "applicant_existing_loan_details": "No existing loans",
        "applicant_monthly_installments": 0,
        "loan_type": "car",
        "loan_purpose": "Purchase of a personal vehicle",
        "requested_amount": 2500000,
        "loan_term_months": 60,
        "guarantor": {
            "full_name": "Ahmed Khan",
            "cnic": "3520212345672",
            "date_of_birth": "1990-08-15",
            "phone": "03001234568",
            "email": "ahmed@example.com",
            "address": "Lahore, Pakistan",
            "employer_name": "XYZ Company",
            "designation": "Business Manager",
            "employment_type": "Business Owner",
            "monthly_income": 200000,
            "existing_loan_details": "No existing loans",
            "monthly_installments": 0
        }
    }



def make_request(monkeypatch, payload=None, has_permission=True):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: has_permission
    )

    service_mock = Mock(
        return_value=(True, sample_application())
    )

    monkeypatch.setattr(
        applications,
        "create_application",
        service_mock
    )

    async def request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.post(
                "/api/applications/",
                json=payload if payload is not None
                else valid_application_payload()
            )

    return asyncio.run(request()), service_mock


def test_create_application_successfully(monkeypatch):
    response, service_mock = make_request(monkeypatch)

    assert response.status_code == 201
    assert response.json()["application_number"] == (
        "APP-20261227-ABCD1234"
    )
    assert response.json()["applicant_full_name"] == "Ali Khan"
    assert response.json()["application_status"] == "draft"
    assert response.json()["current_stage"] == (
        "application_submission"
    )

    service_mock.assert_called_once()
    assert service_mock.call_args.kwargs["actor_id"] == 13
    assert service_mock.call_args.kwargs["data"].loan_type == "car"
    assert (
        service_mock.call_args.kwargs["data"].guarantor.full_name
        == "Ahmed Khan"
    )


def test_missing_required_field_returns_422(monkeypatch):
    payload = valid_application_payload()
    del payload["applicant_full_name"]

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_missing_guarantor_returns_422(monkeypatch):
    payload = valid_application_payload()
    del payload["guarantor"]

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_invalid_applicant_cnic_returns_422(monkeypatch):
    payload = valid_application_payload()
    payload["applicant_cnic"] = "12345"

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_invalid_guarantor_cnic_returns_422(monkeypatch):
    payload = valid_application_payload()
    payload["guarantor"]["cnic"] = "12345"

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_invalid_loan_type_returns_422(monkeypatch):
    payload = valid_application_payload()
    payload["loan_type"] = "education"

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 422
    service_mock.assert_not_called()


@pytest.mark.parametrize(
    "loan_type",
    [
        "home_purchase",
        "house_construction",
        "car",
        "personal",
        "startup_business"
    ]
)
def test_all_five_loan_types_are_accepted(monkeypatch, loan_type):
    payload = valid_application_payload()
    payload["loan_type"] = loan_type

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 201
    service_mock.assert_called_once()
    assert service_mock.call_args.kwargs["data"].loan_type == loan_type


@pytest.mark.parametrize("amount", [0, -1000])
def test_invalid_requested_amount_returns_422(monkeypatch, amount):
    payload = valid_application_payload()
    payload["requested_amount"] = amount

    response, service_mock = make_request(monkeypatch, payload)

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_user_without_create_permission_returns_403(monkeypatch):
    response, service_mock = make_request(
        monkeypatch,
        has_permission=False
    )

    assert response.status_code == 403
    assert response.json()["detail"] == (
        "You do not have permission to perform this action"
    )

    service_mock.assert_not_called()


def test_invalid_token_returns_401():
    async def request():
        transport = httpx.ASGITransport(app=app)

        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:
            return await client.post(
                "/api/applications/",
                json=valid_application_payload(),
                headers={
                    "Authorization": "Bearer invalid_token"
                }
            )

    response = asyncio.run(request())

    assert response.status_code == 401
