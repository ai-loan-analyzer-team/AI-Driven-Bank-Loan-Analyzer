
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.db.session import get_db
from backend.app.core.dependencies import require_permission
from backend.app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse
)
from backend.app.services.application_service import create_application


router = APIRouter(
    prefix="/api/applications",
    tags=["Loan Applications"]
)


@router.post("/", response_model=ApplicationResponse, status_code=201)
def add_application(
    data: ApplicationCreate,
    current_user: int = Depends(
        require_permission("create_loan_applications")
    ),
    db: Session = Depends(get_db)
):
    success, result = create_application(
        db=db,
        data=data,
        actor_id=current_user
    )

    if not success:
        raise HTTPException(
            status_code=400,
            detail=result
        )

    return result
