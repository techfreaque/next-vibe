import { z } from "zod";

import { senseComparisonModeSchema } from "../contracts/schema";
import { senseTableQuerySchema } from "../table/schema";

const day = z.iso.date();

export const senseViewSchema = z.object({
  layout: z
    .string()
    .regex(/^[a-z][a-zA-Z0-9._-]{0,79}$/)
    .optional(),
  dimension: z.string().max(120).optional(),
  range: z.string().max(120).optional(),
  from: day.optional(),
  to: day.optional(),
  granularity: z.string().max(120).optional(),
  compare: senseComparisonModeSchema.optional(),
  table: senseTableQuerySchema.optional(),
  filters: z
    .record(
      z.string().max(120),
      z.union([
        z.boolean(),
        z.string().max(120),
        z.array(z.union([z.boolean(), z.string().max(120)])).max(32),
      ]),
    )
    .optional(),
});

export const storedSenseViewSchema = z.object({
  version: z.literal(1),
  view: senseViewSchema,
});

export type SenseView = z.infer<typeof senseViewSchema>;
