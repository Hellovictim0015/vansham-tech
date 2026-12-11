-- Document sharing / privacy. (The app also applies this automatically on first use.)
ALTER TABLE documents ADD COLUMN tree_id INT NULL;
ALTER TABLE documents ADD COLUMN visibility VARCHAR(10) NOT NULL DEFAULT 'private';
ALTER TABLE documents ADD COLUMN password_hash VARCHAR(255) NULL;
ALTER TABLE documents ADD COLUMN file_name VARCHAR(255) NULL;
CREATE TABLE IF NOT EXISTS document_access (
  document_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (document_id, user_id)
);
