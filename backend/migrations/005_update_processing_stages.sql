BEGIN;

-- Normalize legacy default stage value to the agreed Draft -> Decided workflow.
UPDATE loan_applications
SET current_stage = 'draft'
WHERE current_stage = 'application_submission';

UPDATE application_stage_history
SET stage = 'draft'
WHERE stage = 'application_submission';

-- Update default processing stage for new applications.
ALTER TABLE loan_applications
ALTER COLUMN current_stage SET DEFAULT 'draft';

-- Enforce allowed processing stages on loan_applications.
ALTER TABLE loan_applications
DROP CONSTRAINT IF EXISTS loan_applications_current_stage_check;

ALTER TABLE loan_applications
ADD CONSTRAINT loan_applications_current_stage_check
CHECK (
    current_stage IN (
        'draft',
        'submitted',
        'document_review',
        'verification',
        'under_assessment',
        'decided'
    )
);

-- Enforce allowed processing stages on application_stage_history.
ALTER TABLE application_stage_history
DROP CONSTRAINT IF EXISTS application_stage_history_stage_check;

ALTER TABLE application_stage_history
ADD CONSTRAINT application_stage_history_stage_check
CHECK (
    stage IN (
        'draft',
        'submitted',
        'document_review',
        'verification',
        'under_assessment',
        'decided'
    )
);

-- Index for filtering applications by processing stage.
CREATE INDEX IF NOT EXISTS idx_loan_applications_current_stage
    ON loan_applications(current_stage);

COMMIT;
