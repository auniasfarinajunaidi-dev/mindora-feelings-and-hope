import { defineSchedule, registerWorkflows, weekly } from "@lovable.dev/workflows-sdk";

import { weeklySignupSummary } from "./weekly-signup-summary";

const weeklySignupSummarySchedule = defineSchedule({
  id: "weekly-signup-summary",
  workflow: weeklySignupSummary,
  cadence: weekly({ on: ["mon"], at: [9] }),
  timeZone: "Asia/Kuala_Lumpur",
  input: {},
  overlapPolicy: "skip",
});

export default registerWorkflows({
  workflows: [weeklySignupSummary],
  triggers: [weeklySignupSummarySchedule],
});
