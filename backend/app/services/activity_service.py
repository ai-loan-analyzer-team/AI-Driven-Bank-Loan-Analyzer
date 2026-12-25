from datetime import date, timedelta

from sqlalchemy import text
from sqlalchemy.orm import Session


def log_activity(
    db: Session,
    user_id: int,
    action: str,
    object_type: str | None = None,
    object_id: int | None = None,
):
    db.execute(
        text("""
            INSERT INTO activity_records
                (user_id, action, object_type, object_id)
            VALUES
                (:user_id, :action, :object_type, :object_id)
        """),
        {
            "user_id": user_id,
            "action": action,
            "object_type": object_type,
            "object_id": object_id,
        },
    )


def get_activity_records(
    db: Session,
    user_id: int | None = None,
    action: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
):
    query = """
        SELECT
            id,
            user_id,
            action,
            object_type,
            object_id,
            created_at
        FROM activity_records
    """

    conditions = []
    params = {}

    if user_id is not None:
        conditions.append("user_id = :user_id")
        params["user_id"] = user_id

    if action is not None:
        conditions.append("action = :action")
        params["action"] = action

    if start_date is not None:
        conditions.append("created_at >= :start_date")
        params["start_date"] = start_date

    if end_date is not None:
        conditions.append("created_at < :end_date_exclusive")
        params["end_date_exclusive"] = end_date + timedelta(days=1)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY created_at DESC, id DESC"

    result = db.execute(text(query), params).mappings().all()

    return [dict(record) for record in result]