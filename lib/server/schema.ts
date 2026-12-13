import { exec, query } from "@/lib/server/db";

/**
 * Multiple-marriage support. Adds, once per server process and only if missing:
 *   family_spouses.marriage_order  – 1st, 2nd, 3rd … marriage from the member's side
 *   family_spouses.status          – 'current' | 'former'
 *   family_members.other_parent_id – the child's other parent (which spouse is the mother/father)
 *   family_members.about           – free-text description / "about" of the person
 * Same SQL lives in database/migrations/002_multiple_marriages.sql for manual runs.
 */
let done: Promise<void> | null = null;

async function hasColumn(table: string, column: string) {
  const rows = await query(
    `SELECT 1 FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [table, column],
  );
  return rows.length > 0;
}

export function ensureMarriageSchema(): Promise<void> {
  if (!done) {
    done = (async () => {
      if (!(await hasColumn("family_spouses", "marriage_order")))
        await exec("ALTER TABLE family_spouses ADD COLUMN marriage_order INT NOT NULL DEFAULT 1");
      if (!(await hasColumn("family_spouses", "status")))
        await exec("ALTER TABLE family_spouses ADD COLUMN status VARCHAR(10) NOT NULL DEFAULT 'current'");
      if (!(await hasColumn("family_members", "about")))
        await exec("ALTER TABLE family_members ADD COLUMN about TEXT NULL");
      if (!(await hasColumn("family_members", "other_parent_id")))
        await exec("ALTER TABLE family_members ADD COLUMN other_parent_id INT NULL");
    })().catch((e) => {
      done = null; // retry next request
      throw e;
    });
  }
  return done;
}

/**
 * Kul Ratna approval workflow. Members' add / update / delete wait for the tree owner.
 *   status          'approved' (live) | 'pending' (new, not yet approved) | 'rejected'
 *   pending_action  'update' | 'delete' while a change to a live item awaits approval
 *   pending_*       the proposed new values for an 'update'
 */
let kulDone: Promise<void> | null = null;
export function ensureKulRatnaSchema(): Promise<void> {
  if (!kulDone) {
    kulDone = (async () => {
      const cols: [string, string][] = [
        ["created_by", "INT NULL"],
        ["status", "VARCHAR(10) NOT NULL DEFAULT 'approved'"],
        ["pending_action", "VARCHAR(10) NULL"],
        ["pending_member_id", "INT NULL"],
        ["pending_title", "VARCHAR(255) NULL"],
        ["pending_description", "TEXT NULL"],
        ["review_note", "VARCHAR(255) NULL"],
        ["reviewed_at", "DATETIME NULL"],
      ];
      for (const [name, def] of cols) {
        if (!(await hasColumn("kul_ratna", name)))
          await exec(`ALTER TABLE kul_ratna ADD COLUMN ${name} ${def}`);
      }
    })().catch((e) => {
      kulDone = null;
      throw e;
    });
  }
  return kulDone;
}

/**
 * Document sharing.
 *   documents.tree_id        – which family tree the document belongs to
 *   documents.visibility     – 'public' (whole family) | 'selected' (only chosen members) | 'private' (password)
 *   documents.password_hash  – bcrypt hash, only for 'private'
 *   document_access          – the chosen members ('selected') or the people it is shared with ('private')
 * Same SQL lives in database/migrations/004_document_sharing.sql.
 */
let docDone: Promise<void> | null = null;
export function ensureDocumentSchema(): Promise<void> {
  if (!docDone) {
    docDone = (async () => {
      const cols: [string, string][] = [
        ["tree_id", "INT NULL"],
        ["visibility", "VARCHAR(10) NOT NULL DEFAULT 'private'"],
        ["password_hash", "VARCHAR(255) NULL"],
        ["file_name", "VARCHAR(255) NULL"],
      ];
      for (const [name, def] of cols) {
        if (!(await hasColumn("documents", name)))
          await exec(`ALTER TABLE documents ADD COLUMN ${name} ${def}`);
      }
      await exec(`CREATE TABLE IF NOT EXISTS document_access (
        document_id INT NOT NULL,
        user_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (document_id, user_id)
      )`);
    })().catch((e) => {
      docDone = null;
      throw e;
    });
  }
  return docDone;
}

/**
 * Gallery sharing.
 *   gallery.tree_id     – the family tree the photo belongs to
 *   gallery.visibility  – 'family' (whole tree) | 'selected' (chosen members) | 'universal' (everyone, shown on the landing page)
 *   gallery_access      – the chosen members for 'selected'
 * Same SQL lives in database/migrations/005_gallery_sharing.sql.
 */
let galDone: Promise<void> | null = null;
export function ensureGallerySchema(): Promise<void> {
  if (!galDone) {
    galDone = (async () => {
      if (!(await hasColumn("gallery", "tree_id"))) await exec("ALTER TABLE gallery ADD COLUMN tree_id INT NULL");
      if (!(await hasColumn("gallery", "visibility")))
        await exec("ALTER TABLE gallery ADD COLUMN visibility VARCHAR(10) NOT NULL DEFAULT 'family'");
      // universal (public) photos wait for the main admin's approval: 'approved' | 'pending' | 'removed'
      if (!(await hasColumn("gallery", "moderation")))
        await exec("ALTER TABLE gallery ADD COLUMN moderation VARCHAR(10) NOT NULL DEFAULT 'approved'");
      if (!(await hasColumn("gallery", "moderation_note"))) await exec("ALTER TABLE gallery ADD COLUMN moderation_note VARCHAR(255) NULL");
      await exec(`CREATE TABLE IF NOT EXISTS gallery_access (
        gallery_id INT NOT NULL,
        user_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (gallery_id, user_id)
      )`);
    })().catch((e) => {
      galDone = null;
      throw e;
    });
  }
  return galDone;
}

/**
 * Main-admin features: blocking, plans (prices), payment ledger, photo moderation, document requests.
 * Same SQL lives in database/migrations/006_admin_plans_payments.sql.
 */
let adminDone: Promise<void> | null = null;
export function ensureAdminSchema(): Promise<void> {
  if (!adminDone) {
    adminDone = (async () => {
      if (!(await hasColumn("users", "blocked"))) await exec("ALTER TABLE users ADD COLUMN blocked TINYINT(1) NOT NULL DEFAULT 0");
      if (!(await hasColumn("users", "blocked_reason"))) await exec("ALTER TABLE users ADD COLUMN blocked_reason VARCHAR(255) NULL");

      const plansExisted = (
        await query("SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'plans' LIMIT 1")
      ).length > 0;
      await exec(`CREATE TABLE IF NOT EXISTS plans (
        id INT AUTO_INCREMENT PRIMARY KEY,
        kind VARCHAR(20) NOT NULL,
        title VARCHAR(150) NOT NULL,
        description VARCHAR(500) NULL,
        amount INT NOT NULL,
        duration_minutes INT NULL,
        active TINYINT(1) NOT NULL DEFAULT 1,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX (kind)
      )`);
      if (!plansExisted) {
        // starting prices = what the app charged before plans existed; the admin edits them in /admin
        const seed: [string, string, string, number, number | null, number][] = [
          ["registration", "वार्षिक सदस्यता", "वंश-वृक्ष, असीमित परिवार-सदस्य, चित्र व यादें", 1, 525600, 1],
          ["dna", "मूल जाँच", "केवल सामान्य डीएनए जानकारी", 2999, null, 1],
          ["dna", "उन्नत जाँच", "सामान्य + पारिवारिक मिलान", 4999, null, 2],
          ["dna", "संपूर्ण जाँच", "सामान्य + स्वास्थ्य + आयु-विश्लेषण", 7999, null, 3],
        ];
        for (const [k, t, d, a, m, o] of seed)
          await exec("INSERT INTO plans (kind, title, description, amount, duration_minutes, sort_order) VALUES (?,?,?,?,?,?)", [k, t, d, a, m, o]);
      }

      // bullet points shown on a plan ("what you get"), stored as a JSON array of strings
      if (!(await hasColumn("plans", "features"))) await exec("ALTER TABLE plans ADD COLUMN features TEXT NULL");

      await exec(`CREATE TABLE IF NOT EXISTS payment_orders (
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
      )`);

      await exec(`CREATE TABLE IF NOT EXISTS kul_ratna_doc_requests (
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
      )`);

      if (!(await hasColumn("dna_orders", "plan_id"))) await exec("ALTER TABLE dna_orders ADD COLUMN plan_id INT NULL");
      if (!(await hasColumn("dna_orders", "plan_title"))) await exec("ALTER TABLE dna_orders ADD COLUMN plan_title VARCHAR(150) NULL");
      if (!(await hasColumn("dna_orders", "amount"))) await exec("ALTER TABLE dna_orders ADD COLUMN amount INT NULL");
      // dna_level held a short code; plan titles are longer
      await exec("ALTER TABLE dna_orders MODIFY dna_level VARCHAR(150) NULL");

      await ensureGallerySchema();
    })().catch((e) => {
      adminDone = null;
      throw e;
    });
  }
  return adminDone;
}
