/** Shared with the ingest definition, so it must stay free of server imports. */
import { z } from "zod";

export const openRouterComparisonSchema = z.object({
  day: z.string(),
  model: z.string(),
  providerUsd: z.number(),
  ledgerUsd: z.number(),
  absorbedUsd: z.number(),
  deltaUsd: z.number(),
  requests: z.number(),
  outsideTolerance: z.boolean(),
});

export type OpenRouterComparison = z.output<typeof openRouterComparisonSchema>;
