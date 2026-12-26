BEGIN;

-- 1. Loan applications, including applicant details
CREATE TABLE loan_applications (
    id BIGSERIAL PRIMARY KEY,
    application_number VARCHAR(30) NOT NULL UNIQUE,

    -- Applicant details
    applicant_full_name VARCHAR(150) NOT NULL,
    applicant_cnic VARCHAR(15) NOT NULL,
    applicant_date_of_birth DATE,
    applicant_email VARCHAR(255),
    applicant_phone VARCHAR(20) NOT NULL,
    applicant_address TEXT NOT NULL,
    applicant_employment_status VARCHAR(50),
    applicant_occupation VARCHAR(100),
    applicant_employer_name VARCHAR(150),
    applicant_monthly_income NUMERIC(15, 2),

    -- Loan details
    loan_type VARCHAR(30) NOT NULL
        CHECK (loan_type IN ('house', 'car', 'personal', 'business')),
    loan_purpose TEXT NOT NULL,
    requested_amount NUMERIC(15, 2) NOT NULL
        CHECK (requested_amount > 0),
    loan_term_months INTEGER
        CHECK (loan_term_months IS NULL OR loan_term_months > 0),

    -- Application processing
    application_status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (
            application_status IN (
                'draft',
                'submitted',
                'under_review',
                'approved',
                'rejected',
                'withdrawn'
            )
        ),
    current_stage VARCHAR(50) NOT NULL DEFAULT 'application_submission',

    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- 2. One guarantor per loan application
CREATE TABLE guarantor_details (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL UNIQUE
        REFERENCES loan_applications(id) ON DELETE RESTRICT,

    full_name VARCHAR(150) NOT NULL,
    cnic VARCHAR(15) NOT NULL,
    relationship_to_applicant VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    address TEXT NOT NULL,
    occupation VARCHAR(100),
    monthly_income NUMERIC(15, 2)
        CHECK (monthly_income IS NULL OR monthly_income >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- 3. Application processing stage history
CREATE TABLE application_stage_history (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL
        REFERENCES loan_applications(id) ON DELETE RESTRICT,

    stage VARCHAR(50) NOT NULL,
    stage_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
            stage_status IN (
                'pending',
                'in_progress',
                'completed',
                'skipped'
            )
        ),

    assigned_to BIGINT
        REFERENCES users(id) ON DELETE SET NULL,

    notes TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- Indexes for common lookups
CREATE INDEX idx_loan_applications_status
    ON loan_applications(application_status);

CREATE INDEX idx_loan_applications_cnic
    ON loan_applications(applicant_cnic);

CREATE INDEX idx_loan_applications_created_at
    ON loan_applications(created_at DESC);

CREATE INDEX idx_application_stage_history_application
    ON application_stage_history(application_id);

CREATE INDEX idx_application_stage_history_assigned_to
    ON application_stage_history(assigned_to);

COMMIT;
