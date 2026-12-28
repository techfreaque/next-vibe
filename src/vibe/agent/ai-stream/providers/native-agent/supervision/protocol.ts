import { z } from "zod";

import { jsonObjectSchema } from "../../../../coding-agent/providers/codex/protocol";
import type { NativeEvent } from "../../../../coding-agent/runtime/native-events";
import {
  nativeReasoningEffortSchema,
  nativeSandboxModeSchema,
} from "../options/schema";
import { NATIVE_CLIS } from "../tool-name";

const scopeId = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);

export const nativeRunFenceSchema = z.strictObject({
  ownerKey: scopeId,
  threadId: scopeId,
  runId: scopeId,
});
export type NativeRunFence = z.infer<typeof nativeRunFenceSchema>;

export const nativeRunKeySchema = nativeRunFenceSchema.extend({
  attempt: z.union([z.literal(0), z.literal(1)]),
});
export type NativeRunKey = z.infer<typeof nativeRunKeySchema>;

export const nativeChatRunSchema = z.object({
  assistantId: z.uuid(),
  parentId: z.uuid().nullable(),
  sequenceId: z.uuid(),
  modelId: z.string().min(1),
  skill: z.string().nullable(),
  ownerMetered: z.boolean(),
});
export type NativeChatRun = z.infer<typeof nativeChatRunSchema>;

export const nativeAppRunSchema = z.object({
  ownerProcess: z.string(),
  cli: z.enum(NATIVE_CLIS),
  model: z.string(),
  seedChars: z.number().int().nonnegative(),
  priorCostUsd: z.number().nonnegative().optional(),
  gateway: z.boolean(),
  walletReceipts: z.boolean().default(false),
  createdAt: z.number().int(),
  chat: nativeChatRunSchema.optional(),
});
export type NativeAppRun = z.infer<typeof nativeAppRunSchema>;
export type NativeAppRunInput = z.input<typeof nativeAppRunSchema>;

export const nativeSteerIntentSchema = z.object({
  requestId: z.uuid(),
  text: z.string(),
  parentId: z.uuid().nullable(),
  authorName: z.string().nullable(),
});
export type NativeSteerIntent = z.infer<typeof nativeSteerIntentSchema>;

const steerText = z
  .string()
  .min(1)
  .max(16_384)
  .refine((text) => text.trim().length > 0);
export const nativeControlSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("interrupt"), requestId: z.uuid() }),
  z.strictObject({
    type: z.literal("steer"),
    requestId: z.uuid(),
    text: steerText,
  }),
]);
export type NativeControl = z.infer<typeof nativeControlSchema>;

export const nativeControlStatusSchema = z.enum([
  "accepted",
  "not-running",
  "not-ready",
  "unavailable",
  "indeterminate",
  "conflict",
]);
export type NativeControlStatus = z.infer<typeof nativeControlStatusSchema>;

export const clientFrameSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("follow"), key: nativeRunKeySchema }),
  z.strictObject({
    type: z.literal("control"),
    key: nativeRunKeySchema,
    command: nativeControlSchema,
  }),
]);

export const MAX_CONTROL_FRAME_BYTES = 100_000;

const nativeEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("session"),
    sessionId: z.string(),
    model: z.string().optional(),
  }),
  z.object({
    type: z.literal("text-delta"),
    blockId: z.string(),
    text: z.string(),
  }),
  z.object({ type: z.literal("text-end"), blockId: z.string() }),
  z.object({
    type: z.literal("reasoning-delta"),
    blockId: z.string(),
    text: z.string(),
  }),
  z.object({ type: z.literal("reasoning-end"), blockId: z.string() }),
  z.object({
    type: z.literal("tool-start"),
    callId: z.string(),
    tool: z.string(),
    input: jsonObjectSchema,
    mcpServer: z.string().optional(),
  }),
  z.object({
    type: z.literal("tool-end"),
    callId: z.string(),
    output: z.string(),
    isError: z.boolean(),
  }),
  z.object({
    type: z.literal("usage"),
    scope: z.enum(["request", "turn"]),
    usage: z.object({
      inputTokens: z.number(),
      outputTokens: z.number(),
      cacheReadTokens: z.number(),
      cacheWriteTokens: z.number(),
      cacheWrite1hTokens: z.number().optional(),
    }),
  }),
  z.object({
    type: z.literal("turn-end"),
    status: z.enum(["completed", "failed", "interrupted"]),
    finalText: z.string(),
    cursor: z.string().optional(),
    costUsd: z.number().optional(),
    error: z.string().optional(),
  }),
]) satisfies z.ZodType<NativeEvent>;

const terminalSchema = z.object({
  type: z.literal("settled"),
  status: z.enum([
    "completed",
    "interrupted",
    "failed",
    "lost",
    "resume-mismatch",
  ]),
  sessionId: z.string(),
  error: z.string().optional(),
});
export type NativeTerminal = z.infer<typeof terminalSchema>;

export const runRecordSchema = z.object({
  sequence: z.number().int().positive(),
  entry: z.union([
    nativeEventSchema,
    terminalSchema,
    z.object({ type: z.literal("steered") }),
  ]),
});
export type NativeRunRecord = z.infer<typeof runRecordSchema>;

const launchBase = z.object({
  model: z.string().min(1),
  prompt: z.string(),
  workspace: z.string().min(1),
  runDir: z.string().min(1),
  gateway: z.boolean(),
});

const historySchema = z.array(
  z.object({ role: z.enum(["user", "assistant"]), content: z.string() }),
);

export const nativeLaunchSchema = z.discriminatedUnion("cli", [
  launchBase.extend({
    cli: z.literal("claude"),
    sessionId: z.string(),
    resume: z.boolean(),
    budgetUsd: z.number().nullable(),
    scratch: z.boolean(),
    args: z.array(z.string()).optional(),
    account: z.string().optional(),
    /** `CLAUDE_CONFIG_DIR` of the account. Absent for the CLI's default. */
    configDir: z.string().optional(),
  }),
  launchBase.extend({
    cli: z.enum(["codex", "agy"]),
    system: z.string(),
    history: historySchema,
    resumeSessionId: z.string().optional(),
    resumeCursor: z.string().nullish(),
    policy: z
      .object({
        cli: z.enum(["codex", "agy"]),
        model: z.string().min(1),
        sandbox: nativeSandboxModeSchema,
        network: z.enum(["off", "on", "provider-default"]),
        effort: nativeReasoningEffortSchema.optional(),
      })
      .optional(),
  }),
  launchBase
    .extend({
      cli: z.literal("open-code"),
      gateway: z.literal(false),
      system: z.string(),
      history: historySchema,
    })
    .strict(),
]);
export type NativeLaunch = z.input<typeof nativeLaunchSchema>;

export interface SupervisedNativeRunner {
  start(): void | Promise<void>;
  result(): Promise<{
    status: string;
    threadId: string;
    error?: string | undefined;
  }>;
  say(text: string): Promise<void>;
  interrupt(): Promise<boolean>;
  cancel(): void;
  close(): void | Promise<void>;
}
