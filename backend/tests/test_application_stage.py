import asyncio
from datetime import date, datetime, timezone
from decimal import Decimal
from unittest.mock import Mock

import httpx
import pytest

from backend.app.main import app
from backend.app.core.dependencies import get_current_user, get_db
from backend.app.api import applications
from backend.app.schemas.application import ApplicationCreate
from backend.app.services import application_service


class FakeResult:
    def __init__(self, row=None, rows=None):
        self.row = row
        self.rows = rows if rows is not None else []

    def mappings(self):
        return self

    def first(self):
        return self.row

    def all(self):
        return self.rows


class FakeDB:
    def __init__(self, results, fail_on_call=None):
        self.results = list(results)
        self.fail_on_call = fail_on_call
        self.queries = []
        self.params = []
        self.committed = False
        self.rolled_back = False

    def execute(self, query, params=None):
        call_index = len(self.queries)
        self.queries.append(str(query))
        self.params.append(params or {})

        if self.fail_on_call is not None and call_index == self.fail_on_call:
            raise RuntimeError("Simulated database failure")

        if self.results:
            return self.results.pop(0)

        return FakeResult()

    def commit(self):
        self.committed = True

    def rollback(self):
        self.rolled_back = True


@pytest.fixture(autouse=True)
def reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def sample_stage_row(
    app_id=1,
    current_stage="draft",
    application_status="draft",
):
    return {
        "id": app_id,
        "application_number": "APP-20261231-ABCD1234EF567890",
        "current_stage": current_stage,
        "application_status": application_status,
    }


def sample_history_row(
    row_id=1,
    app_id=1,
    stage="draft",
    stage_status="in_progress",
    assigned_to=13,
    notes="Application created in draft stage",
):
    now = datetime.now(timezone.utc)
    return {
        "id": row_id,
        "application_id": app_id,
        "stage": stage,
        "stage_status": stage_status,
        "assigned_to": assigned_to,
        "notes": notes,
        "started_at": now,
        "completed_at": now if stage_status == "completed" else None,
        "created_at": now,
    }


def valid_create_data():
    return ApplicationCreate(
        applicant_full_name="Ali Khan",
        applicant_cnic="3520212345671",
        applicant_date_of_birth=date(1995, 5, 10),
        applicant_email="ali@example.com",
        applicant_phone="03001234567",
        applicant_address="Lahore, Pakistan",
        applicant_employment_status="Salaried",
        applicant_employer_name="ABC Company",
        applicant_designation="Software Engineer",
        applicant_monthly_income=Decimal("150000.00"),
        applicant_existing_loan_details="No existing loans",
        applicant_monthly_installments=Decimal("0.00"),
        loan_type="home_purchase",
        loan_purpose="Purchase a residential house",
        requested_amount=Decimal("5000000.00"),
        loan_term_months=120,
        guarantor={
            "full_name": "Ahmed Khan",
            "cnic": "3520212345672",
            "date_of_birth": date(1990, 8, 15),
            "phone": "03001234568",
            "email": "ahmed@example.com",
            "address": "Lahore, Pakistan",
            "employer_name": "XYZ Company",
            "designation": "Business Manager",
            "employment_type": "Business Owner",
            "monthly_income": Decimal("200000.00"),
            "existing_loan_details": "No existing loans",
            "monthly_installments": Decimal("0.00"),
        },
    )


def request_get_stage(monkeypatch, app_id=1, has_permission=True, service_return=None):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: has_permission,
    )

    service_mock = Mock(return_value=service_return)
    monkeypatch.setattr(applications, "get_application_stage", service_mock)

    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get(f"/api/applications/{app_id}/stage")

    return asyncio.run(do_request()), service_mock


def request_patch_stage(
    monkeypatch,
    app_id=1,
    payload=None,
    has_permission=True,
    service_return=None,
):
    from backend.app.core import dependencies

    app.dependency_overrides[get_current_user] = lambda: 13
    app.dependency_overrides[get_db] = lambda: object()

    monkeypatch.setattr(
        dependencies,
        "has_permission",
        lambda db, user_id, permission_code: has_permission,
    )

    service_mock = Mock(return_value=service_return)
    monkeypatch.setattr(applications, "update_application_stage", service_mock)

    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.patch(
                f"/api/applications/{app_id}/stage",
                json=payload if payload is not None else {"stage": "submitted"},
            )

    return asyncio.run(do_request()), service_mock


# ---------- Service tests: valid sequential transitions ----------


@pytest.mark.parametrize(
    "current_stage,new_stage,expected_next",
    [
        ("draft", "submitted", ["document_review"]),
        ("submitted", "document_review", ["verification"]),
        ("document_review", "verification", ["under_assessment"]),
        ("verification", "under_assessment", ["decided"]),
        ("under_assessment", "decided", []),
    ],
)
def test_service_valid_sequential_transitions(
    current_stage, new_stage, expected_next
):
    now = datetime.now(timezone.utc)
    db = FakeDB(
        [
            FakeResult(
                row=sample_stage_row(
                    current_stage=current_stage,
                    application_status="under_review",
                )
            ),
            FakeResult(),  # UPDATE previous history row
            FakeResult(),  # INSERT new history row
            FakeResult(
                row={
                    "id": 1,
                    "application_number": "APP-20261231-ABCD1234EF567890",
                    "current_stage": new_stage,
                    "application_status": "under_review",
                    "updated_at": now,
                }
            ),
            FakeResult(),  # INSERT activity record
        ]
    )

    success, error_type, result = application_service.update_application_stage(
        db=db,
        application_id=1,
        new_stage=new_stage,
        actor_id=13,
        notes=f"Moved to {new_stage}",
    )

    assert success is True
    assert error_type is None
    assert result["previous_stage"] == current_stage
    assert result["current_stage"] == new_stage
    assert result["allowed_next_stages"] == expected_next
    # Status must remain completely independent of stage transitions.
    assert result["application_status"] == "under_review"
    assert db.committed is True
    assert db.rolled_back is False

    # Verify history completed & new history inserted.
    assert "UPDATE application_stage_history" in db.queries[1]
    assert "INSERT INTO application_stage_history" in db.queries[2]
    assert db.params[2]["stage"] == new_stage
    assert db.params[2]["assigned_to"] == 13
    assert db.params[2]["notes"] == f"Moved to {new_stage}"
    if new_stage == "decided":
        assert "'completed'" in db.queries[2]
    else:
        assert "'in_progress'" in db.queries[2]

    # Verify loan_applications UPDATE never modifies application_status.
    assert "SET current_stage = :new_stage" in db.queries[3]
    assert "application_status =" not in db.queries[3]

    # Verify activity record logged.
    assert db.params[4]["user_id"] == 13
    assert db.params[4]["action"] == "UPDATE_APPLICATION_STAGE"
    assert db.params[4]["object_type"] == "LOAN_APPLICATION"
    assert db.params[4]["object_id"] == 1


# ---------- Service tests: invalid transitions & edge cases ----------


@pytest.mark.parametrize(
    "current_stage,new_stage",
    [
        ("draft", "document_review"),        # skip 1
        ("draft", "decided"),                # skip to end
        ("submitted", "verification"),       # skip 1
        ("submitted", "draft"),              # backward
        ("document_review", "submitted"),    # backward
        ("verification", "document_review"), # backward
        ("under_assessment", "submitted"),   # backward skip
        ("draft", "draft"),                  # same stage
        ("verification", "verification"),    # same stage
        ("decided", "decided"),              # already decided
        ("decided", "under_assessment"),     # backward after decided
        ("decided", "draft"),                # reopen after decided
    ],
)
def test_service_invalid_transitions_rejected(current_stage, new_stage):
    db = FakeDB([FakeResult(row=sample_stage_row(current_stage=current_stage))])

    success, error_type, message = application_service.update_application_stage(
        db=db,
        application_id=1,
        new_stage=new_stage,
        actor_id=13,
    )

    assert success is False
    assert error_type == "invalid_transition"
    assert isinstance(message, str) and message
    assert db.committed is False
    assert len(db.queries) == 1


def test_service_unknown_stage_rejected():
    db = FakeDB([FakeResult(row=sample_stage_row(current_stage="draft"))])

    success, error_type, message = application_service.update_application_stage(
        db=db,
        application_id=1,
        new_stage="approved",
        actor_id=13,
    )

    assert success is False
    assert error_type == "invalid_transition"
    assert "Invalid processing stage" in message
    assert db.committed is False


def test_service_update_missing_application_returns_not_found():
    db = FakeDB([FakeResult(row=None)])

    success, error_type, message = application_service.update_application_stage(
        db=db,
        application_id=99999,
        new_stage="submitted",
        actor_id=13,
    )

    assert success is False
    assert error_type == "not_found"
    assert message == "Application not found"
    assert db.committed is False


def test_service_update_rolls_back_on_db_error():
    db = FakeDB(
        [
            FakeResult(row=sample_stage_row(current_stage="draft")),
            FakeResult(),
            FakeResult(),
        ],
        fail_on_call=3,  # fail during loan_applications UPDATE
    )

    with pytest.raises(RuntimeError, match="Simulated database failure"):
        application_service.update_application_stage(
            db=db,
            application_id=1,
            new_stage="submitted",
            actor_id=13,
        )

    assert db.committed is False
    assert db.rolled_back is True


def test_service_get_stage_returns_history_and_allowed_next():
    db = FakeDB(
        [
            FakeResult(row=sample_stage_row(current_stage="submitted")),
            FakeResult(
                rows=[
                    sample_history_row(
                        row_id=1,
                        stage="draft",
                        stage_status="completed",
                    ),
                    sample_history_row(
                        row_id=2,
                        stage="submitted",
                        stage_status="in_progress",
                        notes="Submitted for review",
                    ),
                ]
            ),
        ]
    )

    result = application_service.get_application_stage(db, 1)

    assert result["application_id"] == 1
    assert result["current_stage"] == "submitted"
    assert result["allowed_next_stages"] == ["document_review"]
    assert result["application_status"] == "draft"
    assert len(result["history"]) == 2
    assert result["history"][0]["stage"] == "draft"
    assert result["history"][1]["stage"] == "submitted"


def test_service_get_stage_missing_returns_none():
    db = FakeDB([FakeResult(row=None)])

    assert application_service.get_application_stage(db, 999) is None


# ---------- Service tests: create_application initializes draft & history ----------


def test_create_application_initializes_draft_and_history():
    now = datetime.now(timezone.utc)
    created_row = {
        "id": 42,
        "application_number": "APP-20261231-1234567890ABCDEF",
        "current_stage": "draft",
        "application_status": "draft",
        "created_at": now,
        "updated_at": now,
    }
    db = FakeDB(
        [
            FakeResult(row=created_row),  # INSERT loan_applications
            FakeResult(),                 # INSERT guarantor_details
            FakeResult(),                 # INSERT application_stage_history
            FakeResult(),                 # INSERT activity_records
        ]
    )

    success, result = application_service.create_application(
        db=db,
        data=valid_create_data(),
        actor_id=13,
    )

    assert success is True
    assert result["current_stage"] == "draft"
    assert db.params[0]["current_stage"] == "draft"
    assert "INSERT INTO application_stage_history" in db.queries[2]
    assert db.params[2]["application_id"] == 42
    assert db.params[2]["stage"] == "draft"
    assert db.params[2]["stage_status"] == "in_progress"
    assert db.params[2]["assigned_to"] == 13
    assert db.params[3]["action"] == "CREATE_LOAN_APPLICATION"
    assert db.committed is True
    assert db.rolled_back is False


def test_create_application_rolls_back_if_history_insert_fails():
    now = datetime.now(timezone.utc)
    created_row = {
        "id": 42,
        "application_number": "APP-20261231-1234567890ABCDEF",
        "current_stage": "draft",
        "application_status": "draft",
        "created_at": now,
        "updated_at": now,
    }
    db = FakeDB(
        [FakeResult(row=created_row), FakeResult()],
        fail_on_call=2,  # fail during application_stage_history INSERT
    )

    with pytest.raises(RuntimeError, match="Simulated database failure"):
        application_service.create_application(
            db=db,
            data=valid_create_data(),
            actor_id=13,
        )

    assert db.committed is False
    assert db.rolled_back is True


# ---------- API tests: GET /api/applications/{id}/stage ----------


def test_api_get_stage_success(monkeypatch):
    service_data = {
        "application_id": 1,
        "application_number": "APP-20261231-ABCD1234EF567890",
        "current_stage": "document_review",
        "allowed_next_stages": ["verification"],
        "application_status": "under_review",
        "history": [sample_history_row(stage="draft", stage_status="completed")],
    }

    response, service_mock = request_get_stage(
        monkeypatch, app_id=1, service_return=service_data
    )

    assert response.status_code == 200
    body = response.json()
    assert body["current_stage"] == "document_review"
    assert body["allowed_next_stages"] == ["verification"]
    assert body["application_status"] == "under_review"
    assert len(body["history"]) == 1
    service_mock.assert_called_once()


def test_api_get_stage_not_found_returns_404(monkeypatch):
    response, _ = request_get_stage(monkeypatch, app_id=999, service_return=None)

    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"


def test_api_get_stage_forbidden_returns_403(monkeypatch):
    response, service_mock = request_get_stage(
        monkeypatch, has_permission=False
    )

    assert response.status_code == 403
    service_mock.assert_not_called()


def test_api_get_stage_unauthorized_returns_401():
    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.get(
                "/api/applications/1/stage",
                headers={"Authorization": "Bearer invalid_token"},
            )

    response = asyncio.run(do_request())
    assert response.status_code == 401


# ---------- API tests: PATCH /api/applications/{id}/stage ----------


def test_api_patch_stage_success_and_strips_notes(monkeypatch):
    now = datetime.now(timezone.utc)
    service_data = (
        True,
        None,
        {
            "application_id": 1,
            "application_number": "APP-20261231-ABCD1234EF567890",
            "previous_stage": "under_assessment",
            "current_stage": "decided",
            "allowed_next_stages": [],
            "application_status": "under_review",
            "updated_at": now,
        },
    )

    response, service_mock = request_patch_stage(
        monkeypatch,
        payload={"stage": "decided", "notes": "  Final review completed  "},
        service_return=service_data,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["previous_stage"] == "under_assessment"
    assert body["current_stage"] == "decided"
    assert body["allowed_next_stages"] == []
    # Status stays under_review, never auto-approved/rejected.
    assert body["application_status"] == "under_review"

    assert service_mock.call_args.kwargs["actor_id"] == 13
    assert service_mock.call_args.kwargs["new_stage"] == "decided"
    assert service_mock.call_args.kwargs["notes"] == "Final review completed"


def test_api_patch_stage_blank_notes_normalized_to_none(monkeypatch):
    now = datetime.now(timezone.utc)
    service_data = (
        True,
        None,
        {
            "application_id": 1,
            "application_number": "APP-20261231-ABCD1234EF567890",
            "previous_stage": "draft",
            "current_stage": "submitted",
            "allowed_next_stages": ["document_review"],
            "application_status": "draft",
            "updated_at": now,
        },
    )

    response, service_mock = request_patch_stage(
        monkeypatch,
        payload={"stage": "submitted", "notes": "   "},
        service_return=service_data,
    )

    assert response.status_code == 200
    assert service_mock.call_args.kwargs["notes"] is None


def test_api_patch_stage_invalid_transition_returns_400(monkeypatch):
    response, _ = request_patch_stage(
        monkeypatch,
        payload={"stage": "verification"},
        service_return=(
            False,
            "invalid_transition",
            "Invalid stage transition from 'draft' to 'verification'",
        ),
    )

    assert response.status_code == 400
    assert "Invalid stage transition" in response.json()["detail"]


def test_api_patch_stage_not_found_returns_404(monkeypatch):
    response, _ = request_patch_stage(
        monkeypatch,
        app_id=999,
        payload={"stage": "submitted"},
        service_return=(False, "not_found", "Application not found"),
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"


def test_api_patch_stage_invalid_stage_value_returns_422(monkeypatch):
    response, service_mock = request_patch_stage(
        monkeypatch, payload={"stage": "approved"}
    )

    assert response.status_code == 422
    service_mock.assert_not_called()


def test_api_patch_stage_forbidden_returns_403(monkeypatch):
    response, service_mock = request_patch_stage(
        monkeypatch,
        payload={"stage": "submitted"},
        has_permission=False,
    )

    assert response.status_code == 403
    service_mock.assert_not_called()


def test_api_patch_stage_unauthorized_returns_401():
    async def do_request():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            return await client.patch(
                "/api/applications/1/stage",
                json={"stage": "submitted"},
                headers={"Authorization": "Bearer invalid_token"},
            )

    response = asyncio.run(do_request())
    assert response.status_code == 401
