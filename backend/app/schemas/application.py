
import re
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)


EmploymentType = Literal[
    "Salaried",
    "Self-Employed",
    "Business Owner",
    "Retired",
]

ProcessingStage = Literal[
    "draft",
    "submitted",
    "document_review",
    "verification",
    "under_assessment",
    "decided",
]

LoanType = Literal[
    "home_purchase",
    "house_construction",
    "car",
    "personal",
    "startup_business",
]

ApplicationStatus = Literal[
    "draft",
    "submitted",
    "under_review",
    "approved",
    "rejected",
    "withdrawn",
]


def validate_pakistani_phone(value: str) -> str:
    normalized = re.sub(r"[\s-]", "", value)

    if not re.fullmatch(r"(03\d{9}|\+923\d{9}|923\d{9})", normalized):
        raise ValueError(
            "Enter a valid Pakistani phone number, e.g. +92 3XX XXXXXXX"
        )

    return value


def validate_cnic_number(value: str) -> str:
    normalized = value.replace("-", "").strip()

    if not normalized.isdigit() or len(normalized) != 13:
        raise ValueError("CNIC must contain exactly 13 digits")

    return normalized


def validate_date_of_birth(value: date) -> date:
    if value >= date.today():
        raise ValueError("Date of birth must be in the past")

    return value


class GuarantorCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    cnic: str = Field(min_length=13, max_length=15)
    date_of_birth: date

    phone: str = Field(min_length=7, max_length=20)
    email: EmailStr
    address: str = Field(min_length=5)

    employer_name: str = Field(min_length=2, max_length=150)
    designation: str = Field(min_length=2, max_length=100)
    employment_type: EmploymentType

    monthly_income: Decimal = Field(
        ge=0, max_digits=15, decimal_places=2
    )

    existing_loan_details: str | None = None
    monthly_installments: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=15,
        decimal_places=2,
    )

    # Kept optional for compatibility with the existing database.
    relationship_to_applicant: str | None = Field(
        default=None, max_length=50
    )

    # Legacy field retained for compatibility.
    occupation: str | None = Field(default=None, max_length=100)

    @field_validator(
        "full_name",
        "phone",
        "address",
        "employer_name",
        "designation",
        mode="before",
    )
    @classmethod
    def reject_blank_required_fields(cls, value):
        if isinstance(value, str):
            value = value.strip()
            if not value:
                raise ValueError("This field cannot be blank")
        return value

    @field_validator("cnic")
    @classmethod
    def validate_cnic(cls, value):
        return validate_cnic_number(value)

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, value):
        return validate_date_of_birth(value)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value):
        return validate_pakistani_phone(value)


class ApplicationCreate(BaseModel):
    applicant_full_name: str = Field(min_length=2, max_length=150)
    applicant_cnic: str = Field(min_length=13, max_length=15)
    applicant_date_of_birth: date

    applicant_email: EmailStr
    applicant_phone: str = Field(min_length=7, max_length=20)
    applicant_address: str = Field(min_length=5)

    applicant_employment_status: EmploymentType
    applicant_employer_name: str = Field(min_length=2, max_length=150)
    applicant_designation: str = Field(min_length=2, max_length=100)

    applicant_monthly_income: Decimal = Field(
        ge=0, max_digits=15, decimal_places=2
    )

    applicant_existing_loan_details: str | None = None
    applicant_monthly_installments: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=15,
        decimal_places=2,
    )

    # Legacy field retained for compatibility.
    applicant_occupation: str | None = Field(
        default=None, max_length=100
    )

    loan_type: LoanType

    loan_purpose: str = Field(min_length=3)
    requested_amount: Decimal = Field(
        gt=0, max_digits=15, decimal_places=2
    )
    loan_term_months: int | None = Field(default=None, gt=0)

    guarantor: GuarantorCreate

    @field_validator(
        "applicant_full_name",
        "applicant_phone",
        "applicant_address",
        "applicant_employer_name",
        "applicant_designation",
        "loan_purpose",
        mode="before",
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
        return validate_cnic_number(value)

    @field_validator("applicant_date_of_birth")
    @classmethod
    def validate_dob(cls, value):
        return validate_date_of_birth(value)

    @field_validator("applicant_phone")
    @classmethod
    def validate_phone(cls, value):
        return validate_pakistani_phone(value)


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
    applicant_employer_name: str | None = None
    applicant_designation: str | None = None
    applicant_occupation: str | None = None
    applicant_monthly_income: Decimal | None = None
    applicant_existing_loan_details: str | None = None
    applicant_monthly_installments: Decimal | None = None

    loan_type: str
    loan_purpose: str
    requested_amount: Decimal
    loan_term_months: int | None = None

    application_status: str
    current_stage: str
    submitted_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class ApplicationListResponse(BaseModel):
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
    applicant_designation: str | None = None
    applicant_monthly_income: Decimal | None = None
    applicant_existing_loan_details: str | None = None
    applicant_monthly_installments: Decimal | None = None

    loan_type: str
    loan_purpose: str
    requested_amount: Decimal
    loan_term_months: int | None = None

    application_status: str
    current_stage: str
    submitted_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    guarantor_full_name: str | None = None
    guarantor_cnic: str | None = None
    guarantor_date_of_birth: date | None = None
    guarantor_phone: str | None = None
    guarantor_email: str | None = None
    guarantor_address: str | None = None
    guarantor_employer_name: str | None = None
    guarantor_designation: str | None = None
    guarantor_employment_type: str | None = None
    guarantor_monthly_income: Decimal | None = None
    guarantor_existing_loan_details: str | None = None
    guarantor_monthly_installments: Decimal | None = None


class StageUpdateRequest(BaseModel):
    stage: ProcessingStage
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("notes", mode="before")
    @classmethod
    def normalize_notes(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


class StageHistoryItem(BaseModel):
    id: int
    application_id: int
    stage: ProcessingStage
    stage_status: str
    assigned_to: int | None = None
    notes: str | None = None
    started_at: datetime | None = None
    completed_at: datetime | None = None
    created_at: datetime


class StageResponse(BaseModel):
    application_id: int
    application_number: str
    previous_stage: ProcessingStage
    current_stage: ProcessingStage
    allowed_next_stages: list[ProcessingStage]
    application_status: str
    updated_at: datetime


class StageDetailResponse(BaseModel):
    application_id: int
    application_number: str
    current_stage: ProcessingStage
    allowed_next_stages: list[ProcessingStage]
    application_status: str
    history: list[StageHistoryItem]
