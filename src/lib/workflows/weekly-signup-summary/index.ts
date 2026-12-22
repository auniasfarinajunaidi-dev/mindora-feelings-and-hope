import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";

import { countSignups, sendSummary } from "./summary.server";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const weeklySignupSummary = createWorkflow({
  id: "weekly-signup-summary",
  version: "v1",
  description: "Emails the project's owner how many people joined MINDORA in the last 7 days.",
  output: z.object({ joined: z.number(), total: z.number(), sent: z.boolean() }),
}).handler(async (ctx) => {
  const now = await ctx.now({
    id: "read-time",
    meta: { description: "Notes the time the summary starts, so the 7 days are counted from one fixed moment." },
  });
  const nowMs = new Date(now).getTime();
  const sinceIso = new Date(nowMs - WEEK_MS).toISOString();
  const weekKey = new Date(nowMs).toISOString().slice(0, 10);

  const counts = await ctx.step("count-signups", () => countSignups(sinceIso), {
    retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
    meta: {
      title: "Count new sign-ups",
      description: `Counts the MINDORA accounts created in the last 7 days, and all accounts.
- Includes accounts whose email is not confirmed yet.
- Reads numbers only: no names, emails or anything people wrote.
- Journal entries, check-ins, steps and jar moments stay on each phone and are never read.`,
    },
  });

  const mail = await ctx.step("email-summary", () => sendSummary(counts, weekKey), {
    retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
    meta: {
      title: "Email the weekly summary",
      description: `Emails the project's owner the two numbers as a plain notification from Lovable.
- Goes only to the address the owner signs in to Lovable with.
- Sends in quiet weeks too, saying nobody new joined.
- Sends at most one email for the same day, even when the step is retried.`,
    },
  });

  return { joined: counts.joined, total: counts.total, sent: mail.sent };
});
