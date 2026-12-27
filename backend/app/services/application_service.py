
from datetime import datetime
from uuid import uuid4

from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.app.services.activity_service import log_activity


def generate_application_number() -> str:
    """Generate a unique application number."""
    date_part = datetime.now().strftime("%Y%m%d")
    unique_part = uuid4().hex[:16].upper()

    return f"APP-{date_part}-{unique_part}"


def create_application(db: Session, data, actor_id: int):
    try:
        application_number = generate_application_number()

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
                    applicant_monthly_income,
                    loan_type,
                    loan_purpose,
                    requested_amount,
                    loan_term_months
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
                    :applicant_monthly_income,
                    :loan_type,
                    :loan_purpose,
                    :requested_amount,
                    :loan_term_months
                )
                RETURNING *
            """),
            {
                "application_number": application_number,
                **data.model_dump()
            }
        ).mappings().first()

        application = dict(result)

        log_activity(
            db,
            user_id=actor_id,
            action="CREATE_LOAN_APPLICATION",
            object_type="LOAN_APPLICATION",
            object_id=application["id"]
        )

        db.commit()

        return True, application

    except Exception:
        db.rollback()
        raise
