
from datetime import date, datetime, timezone

from backend.app.services.activity_service import get_activity_records


class FakeResult:
    def __init__(self, records):
        self.records = records

    def mappings(self):
        return self

    def all(self):
        return self.records


class FakeDB:
    def __init__(self, records):
        self.records = records
        self.executed_query = None
        self.executed_params = None

    def execute(self, query, params=None):
        self.executed_query = str(query)
        self.executed_params = params or {}
        return FakeResult(self.records)


def sample_records():
    return [
        {
            "id": 2,
            "user_id": 13,
            "action": "UPDATE_STAFF",
            "object_type": "STAFF",
            "object_id": 11,
            "created_at": datetime(
                2026, 12, 25, 15, 30, tzinfo=timezone.utc
            ),
        },
        {
            "id": 1,
            "user_id": 13,
            "action": "LOGIN",
            "object_type": "USER",
            "object_id": 13,
            "created_at": datetime(
                2026, 12, 25, 14, 30, tzinfo=timezone.utc
            ),
        },
    ]


def test_get_all_activity_records():
    db = FakeDB(sample_records())

    records = get_activity_records(db)

    assert len(records) == 2
    assert records[0]["action"] == "UPDATE_STAFF"
    assert records[1]["action"] == "LOGIN"


def test_filter_activity_records_by_user_id():
    db = FakeDB(sample_records())

    get_activity_records(db, user_id=13)

    assert "user_id = :user_id" in db.executed_query
    assert db.executed_params["user_id"] == 13


def test_filter_activity_records_by_action():
    db = FakeDB(sample_records())

    get_activity_records(db, action="LOGIN")

    assert "action = :action" in db.executed_query
    assert db.executed_params["action"] == "LOGIN"


def test_filter_activity_records_by_start_date():
    db = FakeDB(sample_records())

    get_activity_records(db, start_date=date(2026, 12, 25))

    assert "created_at >= :start_date" in db.executed_query
    assert db.executed_params["start_date"] == date(2026, 12, 25)


def test_filter_activity_records_by_end_date():
    db = FakeDB(sample_records())

    get_activity_records(db, end_date=date(2026, 12, 25))

    assert "created_at < :end_date_exclusive" in db.executed_query
    assert db.executed_params["end_date_exclusive"] == date(2026, 12, 26)


def test_filter_activity_records_by_multiple_filters():
    db = FakeDB(sample_records())

    get_activity_records(
        db,
        user_id=13,
        action="LOGIN",
        start_date=date(2026, 12, 1),
        end_date=date(2026, 12, 25),
    )

    assert "user_id = :user_id" in db.executed_query
    assert "action = :action" in db.executed_query
    assert "created_at >= :start_date" in db.executed_query
    assert "created_at < :end_date_exclusive" in db.executed_query

    assert db.executed_params["user_id"] == 13
    assert db.executed_params["action"] == "LOGIN"
    assert db.executed_params["start_date"] == date(2026, 12, 1)
    assert db.executed_params["end_date_exclusive"] == date(2026, 12, 26)
