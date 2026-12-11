import { query } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { protectAdmin } from "@/lib/server/admin";

/** Numbers for the main admin dashboard. */
export const GET = protectAdmin(async () => {
  const one = async (sql: string) => Number((await query(sql))[0]?.c ?? 0);
  const users = await one("SELECT COUNT(*) AS c FROM users WHERE role <> 'admin'");
  const purchased = await one("SELECT COUNT(*) AS c FROM users WHERE role <> 'admin' AND payment = 1");
  const stats = {
    users,
    // joined an existing family with someone's referral code
    members: await one("SELECT COUNT(*) AS c FROM users WHERE role <> 'admin' AND referral_status = 1"),
    // have created their own tree
    creators: await one("SELECT COUNT(DISTINCT user_id) AS c FROM family_trees"),
    purchased,
    // registered but not paid yet (about to purchase)
    pending_purchase: users - purchased,
    blocked: await one("SELECT COUNT(*) AS c FROM users WHERE blocked = 1"),
    trees: await one("SELECT COUNT(*) AS c FROM family_trees"),
    family_members: await one("SELECT COUNT(*) AS c FROM family_members"),
    photos_pending: await one("SELECT COUNT(*) AS c FROM gallery WHERE visibility = 'universal' AND moderation = 'pending'"),
    photos_universal: await one("SELECT COUNT(*) AS c FROM gallery WHERE visibility = 'universal' AND moderation = 'approved'"),
    dna_paid: await one("SELECT COUNT(*) AS c FROM dna_orders WHERE payment_status = 'paid'"),
    dna_open: await one("SELECT COUNT(*) AS c FROM dna_orders WHERE payment_status = 'paid' AND order_status <> 'report_ready'"),
    kul_docs_paid: await one("SELECT COUNT(*) AS c FROM kul_ratna_doc_requests WHERE payment_status = 'paid'"),
    kul_docs_open: await one("SELECT COUNT(*) AS c FROM kul_ratna_doc_requests WHERE payment_status = 'paid' AND status = 'new'"),
    revenue: await one("SELECT COALESCE(SUM(amount),0) AS c FROM payment_orders WHERE status = 'paid'"),
    revenue_registration: await one("SELECT COALESCE(SUM(amount),0) AS c FROM payment_orders WHERE status = 'paid' AND purpose = 'registration'"),
    revenue_dna: await one("SELECT COALESCE(SUM(amount),0) AS c FROM payment_orders WHERE status = 'paid' AND purpose = 'dna'"),
    revenue_kul_doc: await one("SELECT COALESCE(SUM(amount),0) AS c FROM payment_orders WHERE status = 'paid' AND purpose = 'kul_doc'"),
  };
  return json(stats);
});
