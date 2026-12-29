import type { CrmPipelineFiguresResponseOutput } from "./definition";

export const CRM_WEBSITE_FIGURES = [
  "checkoutsStarted",
  "newCustomers",
  "openCheckouts",
  "abandonedCheckouts",
  "websiteRevenue",
] as const satisfies readonly (keyof CrmPipelineFiguresResponseOutput)[];
