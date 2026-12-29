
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
                    :applicant_designation,
                    :applicant_monthly_income,
                    :applicant_existing_loan_details,
                    :applicant_monthly_installments,
                    :loan_type,
                    :loan_purpose,
                    :requested_amount,
                    :loan_term_months
                )
                RETURNING *
            """),
            {
                "application_number": application_number,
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


def get_applications(db: Session):
    """Fetch applications with their applicant and guarantor details."""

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

            ORDER BY la.created_at DESC, la.id DESC
        """)
    ).mappings().all()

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
