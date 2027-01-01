import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import { rollNodeSchema } from "../../image-push/pair-roll";

export const runningNodeSchema = z.object({
  revision: healthRevisionSchema,
  startedAt: z.string().datetime(),
});

export const smokeResultSchema = z.object({
  ok: z.boolean(),
  results: z.array(
    z.object({
      ok: z.boolean(),
      path: z.string(),
      errors: z.array(z.string()).optional(),
    }),
  ),
});

export const edgeReportSchema = z.object({
  user502: z.number().int().nonnegative(),
  user503: z.number().int().nonnegative(),
  /** Those of `user503` the app chose itself: a burst of signed-out page views. */
  pageLimit503: z.number().int().nonnegative().optional(),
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
    s1: rollNodeSchema.optional(),
    s2: rollNodeSchema.optional(),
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
      "held",
      "hosterMaintenance",
      "commitMissing",
      "heldCommitPresent",
      "heldCommitUnknown",
      "migrationsMissing",
      "migrationsUnexpected",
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
  /** What `reason` concerns: commits, migrations, the hold, the hoster's work, the failed step. */
  details: z.array(z.string()).optional(),
  nodes: z
    .object({
      s1: runningNodeSchema.nullable(),
      s2: runningNodeSchema.nullable(),
    })
    .optional(),
  browser: z.object({ s1: z.number().int(), s2: z.number().int() }).optional(),
  edge: edgeReportSchema.optional(),
  /** The other websites on Server 2. One that failed keeps its old release. */
  sites: z
    .array(
      z.object({
        site: z.string(),
        status: z.enum(["current", "shipped", "failed"]),
        problem: z.string().optional(),
      }),
    )
    .optional(),
  /** Nodes a rollback restored or still has to restore. */
  rollbackNodes: z.array(z.enum(["s1", "s2"])).optional(),
  /** Applied migrations the restored release does not know. Null = unknown. */
  migrations: z.array(z.string()).nullable().optional(),
});
