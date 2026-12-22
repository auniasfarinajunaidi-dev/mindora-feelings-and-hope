import { describe, expect, it } from "vitest";

import { summaryText } from "@/lib/workflows/weekly-signup-summary/summary.server";

describe("weekly sign-up summary", () => {
  it("says how many people joined and the total", () => {
    expect(summaryText({ joined: 3, total: 12 })).toBe(
      "3 people joined MINDORA in the last 7 days.\n12 people have an account in total.",
    );
  });
  it("uses the singular for one person", () => {
    expect(summaryText({ joined: 1, total: 1 })).toBe(
      "1 person joined MINDORA in the last 7 days.\n1 person has an account in total.",
    );
  });
  it("still reports a quiet week", () => {
    expect(summaryText({ joined: 0, total: 5 })).toContain("Nobody new joined MINDORA");
  });
});
