import { z } from "zod";

export const opsErrorCountsSchema = z.object({
  open: z.number().int().nonnegative(),
  recent: z.number().int().nonnegative(),
});

export type OpsErrorCounts = z.infer<typeof opsErrorCountsSchema>;
