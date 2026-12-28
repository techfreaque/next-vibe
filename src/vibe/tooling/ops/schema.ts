import {
  agentStatusSchema,
  codingAgentProviderSchema,
} from "next-vibe/agent/ai-stream/agents/enum";
import {
  quotaProviderSchema,
  quotaWindowSchema,
  usagePaceReasonSchema,
} from "next-vibe/agent/ai-stream/providers/native-agent/quota/schema";
import { z } from "zod";

import { opsErrorCountsSchema } from "./errors/schema";

export const operationsTaskListSchema = z.object({
  total: z.number().int().nonnegative(),
  tasks: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      status: z.string(),
      newFromPeople: z.boolean(),
      lastActivityAt: z.string(),
    }),
  ),
});

export const operationsAgentListSchema = z.object({
  agents: z.array(
    z.object({
      name: z.string(),
      provider: codingAgentProviderSchema,
      status: agentStatusSchema,
      finishedAt: z.string().optional(),
    }),
  ),
});

export const operationsQuotaSchema = z.object({
  recommend: quotaProviderSchema.nullable(),
  providers: z.array(
    z.object({
      provider: quotaProviderSchema,
      stale: z.boolean(),
      snapshotAgeHours: z.number().nullable(),
      weekly: quotaWindowSchema.nullable(),
      policy: z.object({ reason: usagePaceReasonSchema.nullable() }).optional(),
    }),
  ),
});

export const operationsDeploySchema = z.object({
  head: z.string(),
  deployed: z.string().nullable(),
  commitsAhead: z.number().int().nonnegative().nullable(),
  startedAt: z.string().nullable(),
});

const sourceError = z.object({ error: z.string() });

export const operationsSnapshotSchema = z.object({
  capturedAt: z.string(),
  instance: z.string().nullable(),
  localInstance: z.string().nullable(),
  errorSource: z.enum(["endpoint", "readOnlyQuery"]),
  tasks: z.union([z.object({ data: operationsTaskListSchema }), sourceError]),
  agents: z.union([z.object({ data: operationsAgentListSchema }), sourceError]),
  quota: z.union([z.object({ data: operationsQuotaSchema }), sourceError]),
  errors: z.union([z.object({ data: opsErrorCountsSchema }), sourceError]),
  deploy: z.union([z.object({ data: operationsDeploySchema }), sourceError]),
});

export type OperationsSnapshot = z.infer<typeof operationsSnapshotSchema>;
