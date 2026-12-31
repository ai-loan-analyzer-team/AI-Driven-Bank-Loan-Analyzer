BEGIN;

ALTER TABLE loan_applications
DROP CONSTRAINT loan_applications_loan_type_check;

ALTER TABLE loan_applications
ADD CONSTRAINT loan_applications_loan_type_check
CHECK (
    loan_type IN (
        'home_purchase',
        'house_construction',
        'car',
        'personal',
        'startup_business'
    )
);

COMMIT;