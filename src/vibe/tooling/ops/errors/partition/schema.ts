import { z } from "zod";

export const partitionNames = ["infra", "ai", "client", "rest"] as const;

const countsSchema = z.object({
  open: z.number().int().nonnegative(),
  recent: z.number().int().nonnegative(),
});

export const partitionCountsSchema = z.object({
  partitions: z.object({
    infra: countsSchema,
    ai: countsSchema,
    client: countsSchema,
    rest: countsSchema,
  }),
});

export const registerSchema = z.object({
  partition: z.enum(partitionNames),
  name: z.string(),
  ready: z.array(z.string()),
});

export const errorPartitionStatusSchema = partitionCountsSchema.extend({
  registers: z.array(registerSchema).nullable(),
  deployedBaseline: z.string().nullable(),
});

export type ErrorPartitionStatus = z.infer<typeof errorPartitionStatusSchema>;
