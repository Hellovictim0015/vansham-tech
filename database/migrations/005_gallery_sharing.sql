-- Gallery sharing. (The app also applies this automatically on first use.)
ALTER TABLE gallery ADD COLUMN tree_id INT NULL;
ALTER TABLE gallery ADD COLUMN visibility VARCHAR(10) NOT NULL DEFAULT 'family';
CREATE TABLE IF NOT EXISTS gallery_access (
  gallery_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (gallery_id, user_id)
);
