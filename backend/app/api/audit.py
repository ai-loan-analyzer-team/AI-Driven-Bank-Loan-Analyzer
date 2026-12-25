from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.app.db.session import get_db
from backend.app.core.dependencies import require_permission
from backend.app.schemas.audit import AuditRecordResponse
from backend.app.services.activity_service import get_activity_records


router = APIRouter(
    prefix="/api/audit-records",
    tags=["Audit Records"]
)


@router.get("/", response_model=list[AuditRecordResponse])
def list_audit_records(
    user_id: int | None = Query(default=None, gt=0),
    action: str | None = Query(default=None, min_length=1, max_length=100),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    current_user: int = Depends(require_permission("view_reports")),
    db: Session = Depends(get_db)
):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="start_date must be on or before end_date"
        )

    return get_activity_records(
        db=db,
        user_id=user_id,
        action=action,
        start_date=start_date,
        end_date=end_date
    )