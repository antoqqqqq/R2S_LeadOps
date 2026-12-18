ALTER TABLE lead_activities
    ADD COLUMN IF NOT EXISTS appointment_id INTEGER;

ALTER TABLE lead_activities
    DROP CONSTRAINT IF EXISTS lead_activities_appointment_id_fkey;

ALTER TABLE lead_activities
    ADD CONSTRAINT lead_activities_appointment_id_fkey
    FOREIGN KEY (appointment_id) REFERENCES appointments(id)
    ON DELETE CASCADE ON UPDATE NO ACTION;

CREATE INDEX IF NOT EXISTS idx_activities_appointment
    ON lead_activities(appointment_id);
