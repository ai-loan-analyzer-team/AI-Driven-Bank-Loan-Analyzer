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