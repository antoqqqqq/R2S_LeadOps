CREATE TABLE IF NOT EXISTS lead_score_rules (
    id SERIAL PRIMARY KEY,
    rule_code VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(200) NOT NULL,
    score_change INTEGER NOT NULL,
    fixed_stage lead_stage,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO lead_score_rules (rule_code, description, score_change, fixed_stage, active) VALUES
('INITIAL_SCORE', 'Điểm khởi tạo', 20, NULL, TRUE),
('ACTIVITY_CONTACTED', 'Liên hệ được', 10, NULL, TRUE),
('ACTIVITY_RESPONDED', 'Khách phản hồi', 5, NULL, TRUE),
('ACTIVITY_APPOINTMENT', 'Hẹn lịch tư vấn', 15, NULL, TRUE),
('ACTIVITY_QUOTE_REQUEST', 'Yêu cầu báo giá/tư vấn', 20, NULL, TRUE),
('ACTIVITY_CONSULTATION', 'Tham gia tư vấn/demo', 20, NULL, TRUE),
('ACTIVITY_QUOTE_SENT', 'Đã gửi báo giá', 0, 'SALE', TRUE),
('ACTIVITY_REGISTERED_PAID', 'Đã đăng ký/thanh toán', 0, 'WON', TRUE),
('ACTIVITY_UNREACHABLE', 'Không liên hệ được', -50, NULL, TRUE),
('ACTIVITY_INACTIVE_7D', 'Không phản hồi quá 7 ngày', -5, NULL, TRUE),
('ACTIVITY_REJECTED', 'Từ chối / không quan tâm', 0, 'LOST', TRUE),
('ACTIVITY_INSUFFICIENT_BUDGET', 'Không đủ ngân sách', 0, 'LOST', TRUE),
('ACTIVITY_CHOSE_COMPETITOR', 'Chọn đối thủ', 0, 'LOST', TRUE),
('ACTIVITY_NOT_FIT', 'Không phù hợp', 0, 'LOST', TRUE),
('ACTIVITY_OTHER', 'Khác', 0, NULL, TRUE),
('ACTIVITY_UPDATE', 'Cập nhật kết quả Activity', 0, NULL, TRUE)
ON CONFLICT (rule_code) DO UPDATE SET
    description = EXCLUDED.description,
    score_change = EXCLUDED.score_change,
    fixed_stage = EXCLUDED.fixed_stage,
    active = EXCLUDED.active;
