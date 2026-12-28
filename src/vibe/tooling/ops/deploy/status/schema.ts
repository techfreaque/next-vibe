import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import { runningNodeSchema, testRunSchema } from "../schema";

const nodeStatusSchema = runningNodeSchema.extend({
  commitsPending: z.number().int().nonnegative().nullable(),
});

const activitySchema = z.object({
  stage: z.enum([
    "gate",
    "tests",
    "push",
    "smoke",
    "running",
    "idle",
    "unavailable",
  ]),
  target: healthRevisionSchema.nullable(),
});

export const smokeStatusSchema = z.object({
  checkedAt: z.string().datetime(),
  ok: z.boolean(),
  passed: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
});

export const deployStatusSchema = z.object({
  head: healthRevisionSchema.nullable(),
  nodes: z.object({
    s1: nodeStatusSchema.nullable(),
    s2: nodeStatusSchema.nullable(),
  }),
  activity: activitySchema,
  /** The GitHub run a release waits for. */
  testRun: testRunSchema.nullable(),
  smoke: z.object({
    s1: smokeStatusSchema.nullable(),
    s2: smokeStatusSchema.nullable(),
    combined: smokeStatusSchema.nullable(),
  }),
});

export type DeployStatus = z.infer<typeof deployStatusSchema>;
