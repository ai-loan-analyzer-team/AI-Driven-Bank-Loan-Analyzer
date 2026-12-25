
from backend.app.services import staff_service


class FakeResult:
    def __init__(self, row=None):
        self.row = row

    def first(self):
        return self.row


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


class StaffUpdateData:
    def __init__(self, full_name=None, email=None, role_id=None):
        self.full_name = full_name
        self.email = email
        self.role_id = role_id


def test_S2_4_T1_successful_staff_update():
    db = FakeDB([
        FakeResult(row=(11,)),
        FakeResult(row=(2,)),
        FakeResult(),
        FakeResult(),
        FakeResult()
    ])

    data = StaffUpdateData(
        full_name="Updated Test Officer",
        email="updated.officer@example.com",
        role_id=2
    )

    success, message = staff_service.update_staff(
        db, 11, data, actor_id=20
    )

    assert success is True
    assert message == "Staff account updated successfully"
    assert db.calls[2]["email"] == "updated.officer@example.com"
    assert db.calls[3]["full_name"] == "Updated Test Officer"
    assert db.calls[3]["role_id"] == 2

    # Verify activity record
    assert db.calls[4]["user_id"] == 20
    assert db.calls[4]["action"] == "UPDATE_STAFF"
    assert db.calls[4]["object_type"] == "STAFF"
    assert db.calls[4]["object_id"] == 11

    assert db.committed is True


def test_S2_4_T2_duplicate_email_rejected():
    db = FakeDB([
        FakeResult(row=(11,)),
        FakeResult(row=(2,)),
        FakeResult(row=(13,))
    ])

    data = StaffUpdateData(
        full_name="Updated Test Officer",
        email="existing@example.com",
        role_id=2
    )

    success, message = staff_service.update_staff(
        db, 11, data, actor_id=20
    )

    assert success is False
    assert message == "Email already exists"
    assert db.committed is False


def test_S2_4_T3_invalid_role_rejected():
    db = FakeDB([
        FakeResult(row=(11,)),
        FakeResult(row=None)
    ])

    data = StaffUpdateData(
        full_name="Updated Test Officer",
        email="updated.officer@example.com",
        role_id=99
    )

    success, message = staff_service.update_staff(
        db, 11, data, actor_id=20
    )

    assert success is False
    assert message == "Role not found"
    assert db.committed is False


def test_S2_4_T4_nonexistent_staff_rejected():
    db = FakeDB([
        FakeResult(row=None)
    ])

    data = StaffUpdateData(
        full_name="Test User",
        email="test.user@example.com",
        role_id=2
    )

    success, message = staff_service.update_staff(
        db, 99999, data, actor_id=20
    )

    assert success is False
    assert message == "Staff account not found"
    assert db.committed is False
