BEGIN;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS employee_id VARCHAR(30),
    ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20),
    ADD COLUMN IF NOT EXISTS department VARCHAR(100);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_employee_id_unique
    ON users (employee_id)
    WHERE employee_id IS NOT NULL;

COMMIT;
