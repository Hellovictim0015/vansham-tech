-- Multiple marriages per person. (The app also applies this automatically on first use.)
ALTER TABLE family_spouses ADD COLUMN marriage_order INT NOT NULL DEFAULT 1;
ALTER TABLE family_spouses ADD COLUMN status VARCHAR(10) NOT NULL DEFAULT 'current';
ALTER TABLE family_members ADD COLUMN other_parent_id INT NULL;
ALTER TABLE family_members ADD COLUMN about TEXT NULL;
