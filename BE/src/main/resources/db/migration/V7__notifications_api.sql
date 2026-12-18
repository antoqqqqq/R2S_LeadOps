DO $$
BEGIN
    CREATE TYPE notification_type_enum AS ENUM (
        'APPOINTMENT_CREATED',
        'APPOINTMENT_UPDATED',
        'APPOINTMENT_CANCELLED',
        'APPOINTMENT_REMINDER',
        'APPOINTMENT_COMPLETED',
        'LEAD_ASSIGNED',
        'LEAD_UPDATED',
        'LEAD_HOT',
        'SYSTEM'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE notification_reference_type_enum AS ENUM ('APPOINTMENT', 'LEAD', 'SYSTEM');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    type notification_type_enum NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    reference_type notification_reference_type_enum,
    reference_id INT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notification_recipients (
    id SERIAL PRIMARY KEY,
    notification_id INT NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notification_recipients(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notification_recipients(user_id, is_read);
