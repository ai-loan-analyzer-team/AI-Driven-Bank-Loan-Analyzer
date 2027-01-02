
from datetime import datetime
from uuid import uuid4

from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.app.services.activity_service import log_activity


PROCESSING_STAGES = (
    "draft",
    "submitted",
    "document_review",
    "verification",
    "under_assessment",
    "decided",
)

ALLOWED_STAGE_TRANSITIONS: dict[str, tuple[str, ...]] = {
    "draft": ("submitted",),
    "submitted": ("document_review",),
    "document_review": ("verification",),
    "verification": ("under_assessment",),
    "under_assessment": ("decided",),
    "decided": (),
}


def get_allowed_next_stages(current_stage: str) -> list[str]:
    """Return permitted next forward single-step stages."""
    return list(ALLOWED_STAGE_TRANSITIONS.get(current_stage, ()))


def generate_application_number() -> str:
    """Generate a unique application number."""
    date_part = datetime.now().strftime("%Y%m%d")
    unique_part = uuid4().hex[:16].upper()

    return f"APP-{date_part}-{unique_part}"


def create_application(db: Session, data, actor_id: int):
    try:
        application_number = generate_application_number()

        # Save applicant and loan information.
        applicant_data = data.model_dump(exclude={"guarantor"})

        result = db.execute(
            text("""
                INSERT INTO loan_applications (
                    application_number,
                    applicant_full_name,
                    applicant_cnic,
                    applicant_date_of_birth,
                    applicant_email,
                    applicant_phone,
                    applicant_address,
                    applicant_employment_status,
                    applicant_occupation,
                    applicant_employer_name,
                    applicant_designation,
                    applicant_monthly_income,
                    applicant_existing_loan_details,
                    applicant_monthly_installments,
                    loan_type,
                    loan_purpose,
                    requested_amount,
                    loan_term_months,
                    current_stage
                )
                VALUES (
                    :application_number,
                    :applicant_full_name,
                    :applicant_cnic,
                    :applicant_date_of_birth,
                    :applicant_email,
                    :applicant_phone,
                    :applicant_address,
                    :applicant_employment_status,
                    :applicant_occupation,
                    :applicant_employer_name,
                    :applicant_designation,
                    :applicant_monthly_income,
                    :applicant_existing_loan_details,
                    :applicant_monthly_installments,
                    :loan_type,
                    :loan_purpose,
                    :requested_amount,
                    :loan_term_months,
                    :current_stage
                )
                RETURNING *
            """),
            {
                "application_number": application_number,
                "current_stage": "draft",
                **applicant_data,
            }
        ).mappings().first()

        application = dict(result)

        # Save guarantor information against the new application.
        guarantor_data = data.guarantor.model_dump(
            exclude={"relationship_to_applicant", "occupation"}
        )

        db.execute(
            text("""
                INSERT INTO guarantor_details (
                    application_id,
                    full_name,
                    cnic,
                    relationship_to_applicant,
                    date_of_birth,
                    phone,
                    email,
                    address,
                    employer_name,
                    designation,
                    employment_type,
                    occupation,
                    monthly_income,
                    existing_loan_details,
                    monthly_installments
                )
                VALUES (
                    :application_id,
                    :full_name,
                    :cnic,
                    :relationship_to_applicant,
                    :date_of_birth,
                    :phone,
                    :email,
                    :address,
                    :employer_name,
                    :designation,
                    :employment_type,
                    :occupation,
                    :monthly_income,
                    :existing_loan_details,
                    :monthly_installments
                )
            """),
            {
                "application_id": application["id"],
                "relationship_to_applicant": None,
                "occupation": None,
                **guarantor_data,
            }
        )

        db.execute(
            text("""
                INSERT INTO application_stage_history (
                    application_id,
                    stage,
                    stage_status,
                    assigned_to,
                    notes,
                    started_at
                )
                VALUES (
                    :application_id,
                    :stage,
                    :stage_status,
                    :assigned_to,
                    :notes,
                    NOW()
                )
            """),
            {
                "application_id": application["id"],
                "stage": "draft",
                "stage_status": "in_progress",
                "assigned_to": actor_id,
                "notes": "Application created in draft stage",
            },
        )

        log_activity(
            db,
            user_id=actor_id,
            action="CREATE_LOAN_APPLICATION",
            object_type="LOAN_APPLICATION",
            object_id=application["id"],
        )

        db.commit()

        return True, application

    except Exception:
        db.rollback()
        raise


def get_applications(
    db: Session,
    search: str | None = None,
    loan_type: str | None = None,
    application_status: str | None = None,
):
    """Fetch applications with optional search and filter criteria.

    Search matches application_number, applicant_full_name, or applicant_cnic
    (including hyphen/space-stripped CNIC queries). Filters match exact
    loan_type and application_status values.
    """
    query = """
            SELECT
                la.id,
                la.application_number,

                la.applicant_full_name,
                la.applicant_cnic,
                la.applicant_date_of_birth,
                la.applicant_email,
                la.applicant_phone,
                la.applicant_address,
                la.applicant_employment_status,
                la.applicant_occupation,
                la.applicant_employer_name,
                la.applicant_designation,
                la.applicant_monthly_income,
                la.applicant_existing_loan_details,
                la.applicant_monthly_installments,

                la.loan_type,
                la.loan_purpose,
                la.requested_amount,
                la.loan_term_months,

                la.application_status,
                la.current_stage,
                la.submitted_at,
                la.created_at,
                la.updated_at,

                gd.full_name AS guarantor_full_name,
                gd.cnic AS guarantor_cnic,
                gd.date_of_birth AS guarantor_date_of_birth,
                gd.phone AS guarantor_phone,
                gd.email AS guarantor_email,
                gd.address AS guarantor_address,
                gd.employer_name AS guarantor_employer_name,
                gd.designation AS guarantor_designation,
                gd.employment_type AS guarantor_employment_type,
                gd.monthly_income AS guarantor_monthly_income,
                gd.existing_loan_details AS guarantor_existing_loan_details,
                gd.monthly_installments AS guarantor_monthly_installments

            FROM loan_applications AS la

            LEFT JOIN guarantor_details AS gd
                ON gd.application_id = la.id
    """

    conditions = []
    params = {}

    if search is not None:
        cleaned_search = search.strip()
        if cleaned_search:
            search_clauses = [
                "la.application_number ILIKE :search_pattern",
                "la.applicant_full_name ILIKE :search_pattern",
                "la.applicant_cnic ILIKE :search_pattern",
            ]
            params["search_pattern"] = f"%{cleaned_search}%"

            normalized_cnic = cleaned_search.replace("-", "").replace(" ", "")
            if normalized_cnic.isdigit() and normalized_cnic != cleaned_search:
                search_clauses.append("la.applicant_cnic ILIKE :cnic_pattern")
                params["cnic_pattern"] = f"%{normalized_cnic}%"

            conditions.append("(" + " OR ".join(search_clauses) + ")")

    if loan_type is not None:
        conditions.append("la.loan_type = :loan_type")
        params["loan_type"] = loan_type

    if application_status is not None:
        conditions.append("la.application_status = :application_status")
        params["application_status"] = application_status

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY la.created_at DESC, la.id DESC"

    result = db.execute(text(query), params).mappings().all()

    return [dict(row) for row in result]

def get_application_by_id(db: Session, application_id: int):
    """Fetch one application with applicant and guarantor details."""

    result = db.execute(
        text("""
            SELECT
                la.id,
                la.application_number,

                la.applicant_full_name,
                la.applicant_cnic,
                la.applicant_date_of_birth,
                la.applicant_email,
                la.applicant_phone,
                la.applicant_address,
                la.applicant_employment_status,
                la.applicant_occupation,
                la.applicant_employer_name,
                la.applicant_designation,
                la.applicant_monthly_income,
                la.applicant_existing_loan_details,
                la.applicant_monthly_installments,

                la.loan_type,
                la.loan_purpose,
                la.requested_amount,
                la.loan_term_months,

                la.application_status,
                la.current_stage,
                la.submitted_at,
                la.created_at,
                la.updated_at,

                gd.full_name AS guarantor_full_name,
                gd.cnic AS guarantor_cnic,
                gd.date_of_birth AS guarantor_date_of_birth,
                gd.phone AS guarantor_phone,
                gd.email AS guarantor_email,
                gd.address AS guarantor_address,
                gd.employer_name AS guarantor_employer_name,
                gd.designation AS guarantor_designation,
                gd.employment_type AS guarantor_employment_type,
                gd.monthly_income AS guarantor_monthly_income,
                gd.existing_loan_details AS guarantor_existing_loan_details,
                gd.monthly_installments AS guarantor_monthly_installments

            FROM loan_applications AS la

            LEFT JOIN guarantor_details AS gd
                ON gd.application_id = la.id

            WHERE la.id = :application_id
        """),
        {"application_id": application_id}
    ).mappings().first()

    return dict(result) if result else None


def get_application_stage(db: Session, application_id: int):
    """Fetch current processing stage, allowed transitions, and stage history."""
    application = db.execute(
        text("""
            SELECT
                id,
                application_number,
                current_stage,
                application_status
            FROM loan_applications
            WHERE id = :application_id
        """),
        {"application_id": application_id},
    ).mappings().first()

    if not application:
        return None

    history_rows = db.execute(
        text("""
            SELECT
                id,
                application_id,
                stage,
                stage_status,
                assigned_to,
                notes,
                started_at,
                completed_at,
                created_at
            FROM application_stage_history
            WHERE application_id = :application_id
            ORDER BY created_at ASC, id ASC
        """),
        {"application_id": application_id},
    ).mappings().all()

    current_stage = application["current_stage"]

    return {
        "application_id": application["id"],
        "application_number": application["application_number"],
        "current_stage": current_stage,
        "allowed_next_stages": get_allowed_next_stages(current_stage),
        "application_status": application["application_status"],
        "history": [dict(row) for row in history_rows],
    }


def update_application_stage(
    db: Session,
    application_id: int,
    new_stage: str,
    actor_id: int,
    notes: str | None = None,
):
    """Transition an application to the next permitted processing stage.

    Keeps current_stage strictly separate from application_status; reaching
    'decided' never automatically approves or rejects the application.
    """
    try:
        application = db.execute(
            text("""
                SELECT
                    id,
                    application_number,
                    current_stage,
                    application_status
                FROM loan_applications
                WHERE id = :application_id
                FOR UPDATE
            """),
            {"application_id": application_id},
        ).mappings().first()

        if not application:
            return False, "not_found", "Application not found"

        current_stage = application["current_stage"]

        if new_stage not in PROCESSING_STAGES:
            return (
                False,
                "invalid_transition",
                f"Invalid processing stage '{new_stage}'",
            )

        if current_stage == "decided":
            return (
                False,
                "invalid_transition",
                "Cannot transition an application that is already decided",
            )

        if new_stage == current_stage:
            return (
                False,
                "invalid_transition",
                f"Application is already in stage '{current_stage}'",
            )

        allowed_next = ALLOWED_STAGE_TRANSITIONS.get(current_stage, ())
        if new_stage not in allowed_next:
            return (
                False,
                "invalid_transition",
                f"Invalid stage transition from '{current_stage}' to '{new_stage}'",
            )

        # Complete the active stage history entry.
        db.execute(
            text("""
                UPDATE application_stage_history
                SET stage_status = 'completed',
                    completed_at = NOW()
                WHERE application_id = :application_id
                  AND stage_status = 'in_progress'
            """),
            {"application_id": application_id},
        )

        # Record the new stage history entry.
        if new_stage == "decided":
            db.execute(
                text("""
                    INSERT INTO application_stage_history (
                        application_id,
                        stage,
                        stage_status,
                        assigned_to,
                        notes,
                        started_at,
                        completed_at
                    )
                    VALUES (
                        :application_id,
                        :stage,
                        'completed',
                        :assigned_to,
                        :notes,
                        NOW(),
                        NOW()
                    )
                """),
                {
                    "application_id": application_id,
                    "stage": new_stage,
                    "assigned_to": actor_id,
                    "notes": notes,
                },
            )
        else:
            db.execute(
                text("""
                    INSERT INTO application_stage_history (
                        application_id,
                        stage,
                        stage_status,
                        assigned_to,
                        notes,
                        started_at
                    )
                    VALUES (
                        :application_id,
                        :stage,
                        'in_progress',
                        :assigned_to,
                        :notes,
                        NOW()
                    )
                """),
                {
                    "application_id": application_id,
                    "stage": new_stage,
                    "assigned_to": actor_id,
                    "notes": notes,
                },
            )

        # Update only current_stage and updated_at; never modify application_status.
        updated = db.execute(
            text("""
                UPDATE loan_applications
                SET current_stage = :new_stage,
                    updated_at = NOW()
                WHERE id = :application_id
                RETURNING
                    id,
                    application_number,
                    current_stage,
                    application_status,
                    updated_at
            """),
            {
                "new_stage": new_stage,
                "application_id": application_id,
            },
        ).mappings().first()

        log_activity(
            db,
            user_id=actor_id,
            action="UPDATE_APPLICATION_STAGE",
            object_type="LOAN_APPLICATION",
            object_id=application_id,
        )

        db.commit()

        return True, None, {
            "application_id": updated["id"],
            "application_number": updated["application_number"],
            "previous_stage": current_stage,
            "current_stage": updated["current_stage"],
            "allowed_next_stages": get_allowed_next_stages(
                updated["current_stage"]
            ),
            "application_status": updated["application_status"],
            "updated_at": updated["updated_at"],
        }

    except Exception:
        db.rollback()
        raise
