-- Kul Ratna approval workflow. (The app also applies this automatically on first use.)
ALTER TABLE kul_ratna ADD COLUMN created_by INT NULL;
ALTER TABLE kul_ratna ADD COLUMN status VARCHAR(10) NOT NULL DEFAULT 'approved';
ALTER TABLE kul_ratna ADD COLUMN pending_action VARCHAR(10) NULL;
ALTER TABLE kul_ratna ADD COLUMN pending_member_id INT NULL;
ALTER TABLE kul_ratna ADD COLUMN pending_title VARCHAR(255) NULL;
ALTER TABLE kul_ratna ADD COLUMN pending_description TEXT NULL;
ALTER TABLE kul_ratna ADD COLUMN review_note VARCHAR(255) NULL;
ALTER TABLE kul_ratna ADD COLUMN reviewed_at DATETIME NULL;
