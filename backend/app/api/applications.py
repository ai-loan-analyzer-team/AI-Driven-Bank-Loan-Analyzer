
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.db.session import get_db
from backend.app.core.dependencies import require_permission
from backend.app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationListResponse,
)
from backend.app.services.application_service import (
    create_application,
    get_applications,
    get_application_by_id,
)


router = APIRouter(
    prefix="/api/applications",
    tags=["Loan Applications"]
)


@router.get("/", response_model=list[ApplicationListResponse])
def list_applications(
    current_user: int = Depends(
        require_permission("view_loan_applications")
    ),
    db: Session = Depends(get_db)
):
    return get_applications(db)


@router.get("/{application_id}", response_model=ApplicationListResponse)
def get_application_details(
    application_id: int,
    current_user: int = Depends(
        require_permission("view_loan_applications")
    ),
    db: Session = Depends(get_db)
):
    application = get_application_by_id(db, application_id)

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    return application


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
