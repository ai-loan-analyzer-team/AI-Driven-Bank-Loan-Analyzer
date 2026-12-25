from datetime import datetime

from pydantic import BaseModel


class AuditRecordResponse(BaseModel):
    id: int
    user_id: int | None = None
    action: str
    object_type: str | None = None
    object_id: int | None = None
    created_at: datetime