import { z } from "zod";

import { jsonSchema } from "../../../../coding-agent/providers/codex/protocol";
import type { NativeEventSink } from "../../../../coding-agent/runtime/native-events";
import type { NativeHistoryTurn } from "../structured-history";

export const openCodeFrameSchema = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.number(), z.string(), z.null()]).optional(),
  method: z.string().optional(),
  params: jsonSchema.optional(),
  result: jsonSchema.optional(),
  error: z.object({ code: z.number().int() }).optional(),
});

export const openCodeInitializeSchema = z.object({
  protocolVersion: z.literal(1),
  _meta: z.object({ opencode: z.object({ version: z.string() }) }).optional(),
});

export const openCodeSessionSchema = z.object({
  sessionId: z.string().min(1).max(128),
  models: z.object({ currentModelId: z.string() }),
  modes: z.object({ currentModeId: z.string() }),
});

const usageSchema = z.object({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  cachedReadTokens: z.number().int().nonnegative().optional(),
  cachedWriteTokens: z.number().int().nonnegative().optional(),
});

export const openCodePromptResultSchema = z.object({
  stopReason: z.enum([
    "end_turn",
    "max_tokens",
    "max_turn_requests",
    "refusal",
    "cancelled",
  ]),
  usage: usageSchema.optional(),
});

export const openCodeUpdateSchema = z.object({
  sessionId: z.string(),
  update: z.object({
    sessionUpdate: z.string(),
    content: z
      .object({ type: z.string(), text: z.string().optional() })
      .optional(),
  }),
});

export interface OpenCodeRunOptions {
  readonly model: string;
  readonly prompt: string;
  readonly system: string;
  readonly history?: readonly NativeHistoryTurn[] | undefined;
  readonly runDir: string;
  readonly onEvent: NativeEventSink;
}
