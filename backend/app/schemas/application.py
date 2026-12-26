
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator


class ApplicationCreate(BaseModel):
    applicant_full_name: str = Field(min_length=2, max_length=150)
    applicant_cnic: str = Field(min_length=13, max_length=15)
    applicant_date_of_birth: date | None = None
    applicant_email: EmailStr | None = None
    applicant_phone: str = Field(min_length=7, max_length=20)
    applicant_address: str = Field(min_length=5)

    applicant_employment_status: str | None = Field(
        default=None, max_length=50
    )
    applicant_occupation: str | None = Field(
        default=None, max_length=100
    )
    applicant_employer_name: str | None = Field(
        default=None, max_length=150
    )
    applicant_monthly_income: Decimal | None = Field(
        default=None, ge=0, max_digits=15, decimal_places=2
    )

    loan_type: Literal["house", "car", "personal", "business"]
    loan_purpose: str = Field(min_length=3)
    requested_amount: Decimal = Field(
        gt=0, max_digits=15, decimal_places=2
    )
    loan_term_months: int | None = Field(default=None, gt=0)

    @field_validator(
        "applicant_full_name",
        "applicant_phone",
        "applicant_address",
        "loan_purpose",
        mode="before"
    )
    @classmethod
    def reject_blank_required_fields(cls, value):
        if isinstance(value, str):
            value = value.strip()
            if not value:
                raise ValueError("This field cannot be blank")
        return value

    @field_validator("applicant_cnic")
    @classmethod
    def validate_cnic(cls, value):
        normalized = value.replace("-", "").strip()

        if not normalized.isdigit() or len(normalized) != 13:
            raise ValueError(
                "CNIC must contain exactly 13 digits"
            )

        return normalized


class ApplicationResponse(BaseModel):
    id: int
    application_number: str
    applicant_full_name: str
    applicant_cnic: str
    applicant_date_of_birth: date | None = None
    applicant_email: str | None = None
    applicant_phone: str
    applicant_address: str
    applicant_employment_status: str | None = None
    applicant_occupation: str | None = None
    applicant_employer_name: str | None = None
    applicant_monthly_income: Decimal | None = None
    loan_type: str
    loan_purpose: str
    requested_amount: Decimal
    loan_term_months: int | None = None
    application_status: str
    current_stage: str
    submitted_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
