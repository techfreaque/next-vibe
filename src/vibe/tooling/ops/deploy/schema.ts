import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import { rollbackNodeSchema } from "../../image-push/rollback";

export const runningNodeSchema = z.object({
  revision: healthRevisionSchema,
  startedAt: z.string().datetime(),
});

export const smokeResultSchema = z.object({
  ok: z.boolean(),
  results: z.array(z.object({ ok: z.boolean(), path: z.string() })),
});

export const edgeReportSchema = z.object({
  user502: z.number().int().nonnegative(),
  user503: z.number().int().nonnegative(),
  user504: z.number().int().nonnegative(),
});

export const releaseJournalSchema = z.object({
  revision: healthRevisionSchema,
  startedAt: z.string().datetime(),
  rolledAt: z.string().datetime().optional(),
  tag: z.string().optional(),
  steps: z.array(z.enum(["built", "s1Deployed", "s2Deployed"])).optional(),
  verifiedAt: z.string().datetime().optional(),
});

/** The latest `--mode=rollback`, so `--mode=resume` can continue it. */
export const rollbackRecordSchema = z.object({
  /** The release the nodes go back to. */
  revision: healthRevisionSchema,
  startedAt: z.string().datetime(),
  nodes: z.object({
    s1: rollbackNodeSchema.optional(),
    s2: rollbackNodeSchema.optional(),
  }),
  /** Applied migrations the release does not know. Null = unknown. */
  migrations: z.array(z.string()).nullable(),
  rolledAt: z.string().datetime().optional(),
  verifiedAt: z.string().datetime().optional(),
  /** A later forward rollout ended this rollback. */
  supersededAt: z.string().datetime().optional(),
});

export const releaseReportSchema = z.object({
  revision: healthRevisionSchema,
  status: z.enum(["checked", "verified", "complete", "blocked"]),
  reason: z
    .enum([
      "nodeMismatch",
      "browserFailed",
      "edgeReportFailed",
      "rollFailed",
      "interruptedRoll",
      "nodeUnavailable",
      "noRollbackImage",
      "rollbackIsRunning",
      "rollbackAmbiguous",
      "rollbackChanged",
      "rollbackFailed",
    ])
    .optional(),
  nodes: z
    .object({
      s1: runningNodeSchema.nullable(),
      s2: runningNodeSchema.nullable(),
    })
    .optional(),
  browser: z.object({ s1: z.number().int(), s2: z.number().int() }).optional(),
  edge: edgeReportSchema.optional(),
  /** Nodes a rollback restored or still has to restore. */
  rollbackNodes: z.array(z.enum(["s1", "s2"])).optional(),
  /** Applied migrations the restored release does not know. Null = unknown. */
  migrations: z.array(z.string()).nullable().optional(),
});
