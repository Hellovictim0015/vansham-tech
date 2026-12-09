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
