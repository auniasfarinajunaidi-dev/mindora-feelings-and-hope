// Server-only helpers for the weekly sign-up summary workflow.
import { notifyOwner } from "@lovable.dev/email-js";

export type SignupCounts = { joined: number; total: number };

/** Counts accounts created since `sinceIso`, and all accounts. Reads counts only, never people's details. */
export async function countSignups(sinceIso: string): Promise<SignupCounts> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [recent, all] = await Promise.all([
    supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", sinceIso),
    supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  if (recent.error) throw new Error(`Could not count new accounts: ${recent.error.message}`);
  if (all.error) throw new Error(`Could not count accounts: ${all.error.message}`);
  return { joined: recent.count ?? 0, total: all.count ?? 0 };
}

export function summaryText(counts: SignupCounts): string {
  const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);
  const first =
    counts.joined === 0
      ? "Nobody new joined MINDORA in the last 7 days."
      : `${people(counts.joined)} joined MINDORA in the last 7 days.`;
  return `${first}\n${people(counts.total)} ${counts.total === 1 ? "has" : "have"} an account in total.`;
}

/** Emails the project's owner. `weekKey` keeps a retried run from sending the same week twice. */
export async function sendSummary(counts: SignupCounts, weekKey: string): Promise<{ sent: boolean }> {
  const result = await notifyOwner(
    { subject: "MINDORA weekly sign-ups", text: summaryText(counts) },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `weekly-signups-${weekKey}` },
  );
  return { sent: result.sent };
}
