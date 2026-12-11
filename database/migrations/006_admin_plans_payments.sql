-- Main admin, plans, payment ledger, photo moderation. (The app also applies this automatically on first use.)
ALTER TABLE users ADD COLUMN blocked TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN blocked_reason VARCHAR(255) NULL;
CREATE TABLE IF NOT EXISTS plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kind VARCHAR(20) NOT NULL,           -- registration | kul_doc | dna
  title VARCHAR(150) NOT NULL,
  description VARCHAR(500) NULL,
  amount INT NOT NULL,                 -- rupees
  duration_minutes INT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (kind)
);
CREATE TABLE IF NOT EXISTS payment_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  purpose VARCHAR(20) NOT NULL,
  plan_id INT NULL,
  amount INT NOT NULL,
  razorpay_order_id VARCHAR(100) NOT NULL UNIQUE,
  razorpay_payment_id VARCHAR(100) NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'created',
  ref_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (user_id)
);
CREATE TABLE IF NOT EXISTS kul_ratna_doc_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  tree_id INT NULL,
  name VARCHAR(150) NOT NULL,
  about TEXT NOT NULL,
  plan_id INT NULL,
  plan_title VARCHAR(150) NULL,
  duration_minutes INT NULL,
  amount INT NOT NULL,
  payment_status VARCHAR(10) NOT NULL DEFAULT 'pending',
  status VARCHAR(10) NOT NULL DEFAULT 'new',
  admin_note VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE dna_orders ADD COLUMN plan_id INT NULL;
ALTER TABLE dna_orders ADD COLUMN plan_title VARCHAR(150) NULL;
ALTER TABLE dna_orders ADD COLUMN amount INT NULL;
ALTER TABLE dna_orders MODIFY dna_level VARCHAR(150) NULL;
ALTER TABLE gallery ADD COLUMN moderation VARCHAR(10) NOT NULL DEFAULT 'approved';
ALTER TABLE gallery ADD COLUMN moderation_note VARCHAR(255) NULL;
-- make someone the main admin:  UPDATE users SET role='admin' WHERE mobile_number='<number>';
