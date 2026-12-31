import { z } from "zod";

export const sourceUsageSummarySchema = z.object({
  source: z.string(),
  runs: z.number().int().nonnegative(),
  costUsd: z.number().nonnegative().nullable(),
  reportedUsd: z.number().nonnegative().nullable(),
  estimatedUsd: z.number().nonnegative().nullable(),
  remoteWalletUsd: z.number().nonnegative().nullable(),
  listValueUsd: z.number().nonnegative().nullable(),
  missingCashCosts: z.number().int().nonnegative(),
  missingListValues: z.number().int().nonnegative(),
});
export type SourceUsageSummary = z.infer<typeof sourceUsageSummarySchema>;
