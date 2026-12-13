-- Vansham: sab naye badlav ek saath. Dobara chalane par bhi surakshit (jo pehle se hai use chhod deta hai).
-- Pehle sahi database chuniye (jaise: USE vansham;) phir poora chalaiye.
SET NAMES utf8mb4;

SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `family_spouses` ADD COLUMN `marriage_order` INT NOT NULL DEFAULT 1', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='family_spouses' AND COLUMN_NAME='marriage_order'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `family_spouses` ADD COLUMN `status` VARCHAR(10) NOT NULL DEFAULT 'current'', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='family_spouses' AND COLUMN_NAME='status'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `family_members` ADD COLUMN `other_parent_id` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='family_members' AND COLUMN_NAME='other_parent_id'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `family_members` ADD COLUMN `about` TEXT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='family_members' AND COLUMN_NAME='about'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `created_by` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='created_by'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `status` VARCHAR(10) NOT NULL DEFAULT 'approved'', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='status'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `pending_action` VARCHAR(10) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='pending_action'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `pending_member_id` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='pending_member_id'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `pending_title` VARCHAR(255) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='pending_title'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `pending_description` TEXT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='pending_description'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `review_note` VARCHAR(255) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='review_note'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `kul_ratna` ADD COLUMN `reviewed_at` DATETIME NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kul_ratna' AND COLUMN_NAME='reviewed_at'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `documents` ADD COLUMN `tree_id` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documents' AND COLUMN_NAME='tree_id'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `documents` ADD COLUMN `visibility` VARCHAR(10) NOT NULL DEFAULT 'private'', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documents' AND COLUMN_NAME='visibility'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `documents` ADD COLUMN `password_hash` VARCHAR(255) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documents' AND COLUMN_NAME='password_hash'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `documents` ADD COLUMN `file_name` VARCHAR(255) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documents' AND COLUMN_NAME='file_name'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `gallery` ADD COLUMN `tree_id` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='gallery' AND COLUMN_NAME='tree_id'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `gallery` ADD COLUMN `visibility` VARCHAR(10) NOT NULL DEFAULT 'family'', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='gallery' AND COLUMN_NAME='visibility'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `gallery` ADD COLUMN `moderation` VARCHAR(10) NOT NULL DEFAULT 'approved'', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='gallery' AND COLUMN_NAME='moderation'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `gallery` ADD COLUMN `moderation_note` VARCHAR(255) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='gallery' AND COLUMN_NAME='moderation_note'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `users` ADD COLUMN `blocked` TINYINT(1) NOT NULL DEFAULT 0', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='blocked'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `users` ADD COLUMN `blocked_reason` VARCHAR(255) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='blocked_reason'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `dna_orders` ADD COLUMN `plan_id` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dna_orders' AND COLUMN_NAME='plan_id'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `dna_orders` ADD COLUMN `plan_title` VARCHAR(150) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dna_orders' AND COLUMN_NAME='plan_title'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `dna_orders` ADD COLUMN `amount` INT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dna_orders' AND COLUMN_NAME='amount'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

ALTER TABLE dna_orders MODIFY dna_level VARCHAR(150) NULL;

CREATE TABLE IF NOT EXISTS document_access (
  document_id INT NOT NULL, user_id INT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (document_id, user_id));
CREATE TABLE IF NOT EXISTS gallery_access (
  gallery_id INT NOT NULL, user_id INT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (gallery_id, user_id));
CREATE TABLE IF NOT EXISTS plans (
  id INT AUTO_INCREMENT PRIMARY KEY, kind VARCHAR(20) NOT NULL, title VARCHAR(150) NOT NULL,
  description VARCHAR(500) NULL, amount INT NOT NULL, duration_minutes INT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX (kind));
CREATE TABLE IF NOT EXISTS payment_orders (
  id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, purpose VARCHAR(20) NOT NULL, plan_id INT NULL,
  amount INT NOT NULL, razorpay_order_id VARCHAR(100) NOT NULL UNIQUE, razorpay_payment_id VARCHAR(100) NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'created', ref_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX (user_id));
CREATE TABLE IF NOT EXISTS kul_ratna_doc_requests (
  id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, tree_id INT NULL, name VARCHAR(150) NOT NULL,
  about TEXT NOT NULL, plan_id INT NULL, plan_title VARCHAR(150) NULL, duration_minutes INT NULL,
  amount INT NOT NULL, payment_status VARCHAR(10) NOT NULL DEFAULT 'pending',
  status VARCHAR(10) NOT NULL DEFAULT 'new', admin_note VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);

-- shuruaati plan (sirf tab jab plans khaali ho)
INSERT INTO plans (kind, title, description, amount, duration_minutes, sort_order)
SELECT * FROM (
  SELECT 'registration' k, 'वार्षिक सदस्यता' t, 'वंश-वृक्ष, असीमित परिवार-सदस्य, चित्र व यादें' d, 1 a, 525600 m, 1 o
  UNION ALL SELECT 'dna', 'मूल जाँच', 'केवल सामान्य डीएनए जानकारी', 2999, NULL, 1
  UNION ALL SELECT 'dna', 'उन्नत जाँच', 'सामान्य + पारिवारिक मिलान', 4999, NULL, 2
  UNION ALL SELECT 'dna', 'संपूर्ण जाँच', 'सामान्य + स्वास्थ्य + आयु-विश्लेषण', 7999, NULL, 3
) seed WHERE NOT EXISTS (SELECT 1 FROM plans);

-- मुख्य एडमिन बनाइए (अपना नंबर डालिए; पहले उस नंबर से रजिस्ट्रेशन होना चाहिए)
-- UPDATE users SET role='admin' WHERE mobile_number='9XXXXXXXXX';

-- plan ke points ("kya-kya milega")
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `plans` ADD COLUMN `features` TEXT NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='plans' AND COLUMN_NAME='features'); PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
