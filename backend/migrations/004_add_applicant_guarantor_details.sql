BEGIN;

ALTER TABLE loan_applications
    ADD COLUMN IF NOT EXISTS applicant_designation VARCHAR(100),
    ADD COLUMN IF NOT EXISTS applicant_existing_loan_details TEXT,
    ADD COLUMN IF NOT EXISTS applicant_monthly_installments NUMERIC(15, 2)
        CHECK (
            applicant_monthly_installments IS NULL
            OR applicant_monthly_installments >= 0
        );

ALTER TABLE guarantor_details
    ADD COLUMN IF NOT EXISTS date_of_birth DATE,
    ADD COLUMN IF NOT EXISTS employer_name VARCHAR(150),
    ADD COLUMN IF NOT EXISTS designation VARCHAR(100),
    ADD COLUMN IF NOT EXISTS employment_type VARCHAR(50),
    ADD COLUMN IF NOT EXISTS existing_loan_details TEXT,
    ADD COLUMN IF NOT EXISTS monthly_installments NUMERIC(15, 2)
        CHECK (
            monthly_installments IS NULL
            OR monthly_installments >= 0
        );

-- Relationship is not part of the requested Figma form.
ALTER TABLE guarantor_details
    ALTER COLUMN relationship_to_applicant DROP NOT NULL;

COMMIT;
