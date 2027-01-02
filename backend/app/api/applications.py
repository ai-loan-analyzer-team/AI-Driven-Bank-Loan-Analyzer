
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.app.db.session import get_db
from backend.app.core.dependencies import require_permission
from backend.app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationListResponse,
    ApplicationStatus,
    LoanType,
    StageUpdateRequest,
    StageResponse,
    StageDetailResponse,
)
from backend.app.services.application_service import (
    create_application,
    get_applications,
    get_application_by_id,
    get_application_stage,
    update_application_stage,
)


router = APIRouter(
    prefix="/api/applications",
    tags=["Loan Applications"]
)


@router.get("/", response_model=list[ApplicationListResponse])
def list_applications(
    search: str | None = Query(
        default=None,
        min_length=1,
        max_length=150,
        description="Search by application number, applicant name, or CNIC",
    ),
    loan_type: LoanType | None = Query(
        default=None,
        description="Filter by loan type",
    ),
    status: ApplicationStatus | None = Query(
        default=None,
        description="Filter by application status",
    ),
    current_user: int = Depends(
        require_permission("view_loan_applications")
    ),
    db: Session = Depends(get_db)
):
    cleaned_search = search.strip() if search is not None else None

    return get_applications(
        db=db,
        search=cleaned_search or None,
        loan_type=loan_type,
        application_status=status,
    )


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


@router.get(
    "/{application_id}/stage",
    response_model=StageDetailResponse,
)
def get_stage(
    application_id: int,
    current_user: int = Depends(
        require_permission("view_loan_applications")
    ),
    db: Session = Depends(get_db),
):
    stage_info = get_application_stage(db, application_id)

    if not stage_info:
        raise HTTPException(
            status_code=404,
            detail="Application not found",
        )

    return stage_info


@router.patch(
    "/{application_id}/stage",
    response_model=StageResponse,
)
def change_application_stage(
    application_id: int,
    data: StageUpdateRequest,
    current_user: int = Depends(
        require_permission("update_loan_status")
    ),
    db: Session = Depends(get_db),
):
    success, error_type, result = update_application_stage(
        db=db,
        application_id=application_id,
        new_stage=data.stage,
        actor_id=current_user,
        notes=data.notes,
    )

    if not success:
        status_code = 404 if error_type == "not_found" else 400
        raise HTTPException(
            status_code=status_code,
            detail=result,
        )

    return result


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
