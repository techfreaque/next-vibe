import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { spyOn } from "bun:test";
import { CallbackMode, CallbackModeDB } from "next-vibe/execute-tool/constants";
import { MCPToolSourceProtocol } from "next-vibe/platforms/mcp/server/tool-source-protocol";
import { MCPErrorCode } from "next-vibe/platforms/mcp/types";
import { z } from "zod";

import { CORTEX_MKDIR_ALIAS } from "../../../../cortex/constants";
import { ChatModelId, type ChatModelOption } from "../../../models";
import { NativeRunMeter } from "../../../repository/core/native-run-meter";
import type { NativeCli } from "../tool-name";
import {
  acpMcpTargetSchema,
  acpToolShapeSchema,
  acpToolSignatureSchema,
} from "./gateway-acp-signature";
import { GATEWAY_PEER } from "./gateway-remote.fixture";

export const recordingPath = "/documents/gateway-replay";

export const gatewayRecordingCase = z.strictObject({
  cli: z.enum(["claude", "codex", "agy"]),
  mode: z.enum(CallbackModeDB),
  remote: z.boolean(),
  deny: z.boolean(),
});
export type GatewayRecordingCase = z.infer<typeof gatewayRecordingCase>;

const requestSchema = z.strictObject({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.number(), z.literal("recorded-mcp-request")]),
  method: z.literal("tools/call"),
  params: z.strictObject({
    name: z.literal("execute-tool"),
    arguments: z.strictObject({
      toolName: z.literal(CORTEX_MKDIR_ALIAS),
      input: z.strictObject({ path: z.literal(recordingPath) }),
      callbackMode: z.enum(CallbackModeDB),
      instanceId: z.literal(GATEWAY_PEER).optional(),
    }),
  }),
});
type GatewayRequest = z.infer<typeof requestSchema>;

// MCP clients can attach protocol metadata alongside the tool parameters.
// Keep that transport metadata out of the replay artifact.
const incomingRequestSchema = z.object({
  ...requestSchema.shape,
  params: z.object(requestSchema.shape.params.shape),
});

const tokenCount = z.number().int().nonnegative();
const usageEvent = z.object({
  type: z.literal("usage"),
  scope: z.enum(["request", "turn"]),
  usage: z.object({
    inputTokens: tokenCount,
    outputTokens: tokenCount,
    cacheReadTokens: tokenCount,
    cacheWriteTokens: tokenCount,
    cacheWrite1hTokens: tokenCount.optional(),
  }),
});

const permissionKind = z.enum([
  "allow_once",
  "allow_always",
  "reject_once",
  "reject_always",
]);
export const acpObservation = z.union([
  z.strictObject({
    event: z.enum(["session/new", "session/resume"]),
    gatewayConfigured: z.boolean(),
  }),
  z.strictObject({
    event: z.literal("permission-request"),
    gateway: z.boolean(),
    signature: acpToolSignatureSchema,
    target: acpMcpTargetSchema,
    shape: acpToolShapeSchema,
    kinds: z.array(permissionKind),
  }),
  z.strictObject({
    event: z.literal("permission-decision"),
    gateway: z.boolean(),
    signature: acpToolSignatureSchema,
    target: acpMcpTargetSchema,
    outcome: z.enum(["selected", "cancelled"]),
    selectedKind: permissionKind.nullable(),
  }),
  z.strictObject({
    event: z.literal("permission-unrecognized"),
    shape: acpToolShapeSchema,
  }),
  z.strictObject({
    event: z.enum(["tool_call", "tool_call_update"]),
    gateway: z.boolean(),
    signature: acpToolSignatureSchema,
    target: acpMcpTargetSchema,
    shape: acpToolShapeSchema,
    status: z
      .enum(["pending", "in_progress", "completed", "failed"])
      .nullable(),
  }),
  z.strictObject({
    event: z.enum(["assistant-text", "permission-parked", "session/cancel"]),
  }),
  z.strictObject({
    event: z.literal("prompt-result"),
    reason: z.enum([
      "cancelled",
      "end_turn",
      "max_tokens",
      "max_turn_requests",
      "refusal",
      "stop_sequence",
      "other",
    ]),
    reportedUsage: z.boolean(),
    afterCancel: z.boolean(),
  }),
]);

export const gatewayRecording = gatewayRecordingCase
  .extend({
    format: z.literal("vibe-native-mcp-capture-1"),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    model: z.enum([
      ChatModelId.NATIVE_CLAUDE_HAIKU,
      ChatModelId.NATIVE_CODEX_SOL,
      ChatModelId.NATIVE_AGY_NEON,
    ]),
    request: requestSchema,
    nativeUsage: z.array(usageEvent),
    acp: z.array(acpObservation).optional(),
  })
  .refine(({ cli, mode, remote, deny, model, request }) => {
    const args = request.params.arguments;
    return (
      model === captureModel[cli] &&
      (!deny || mode === CallbackMode.APPROVE) &&
      args.callbackMode ===
        (mode === CallbackMode.APPROVE && !deny ? CallbackMode.WAIT : mode) &&
      args.instanceId === (remote ? GATEWAY_PEER : undefined)
    );
  }, "Capture metadata and the observed MCP call must agree");
export type GatewayRecording = z.infer<typeof gatewayRecording>;

export const captureModel = {
  claude: ChatModelId.NATIVE_CLAUDE_HAIKU,
  codex: ChatModelId.NATIVE_CODEX_SOL,
  agy: ChatModelId.NATIVE_AGY_NEON,
} satisfies Record<Exclude<NativeCli, "open-code">, ChatModelId>;

export function recordingName({
  cli,
  mode,
  remote,
  deny,
}: GatewayRecordingCase): string {
  return `${cli}-${mode}-${remote ? "remote" : "local"}${deny ? "-deny" : ""}`;
}

const mcpReply = z.object({
  content: z.tuple([z.object({ type: z.literal("text"), text: z.string() })]),
  isError: z.boolean().optional(),
});

/** Live view of one observed gateway recording. */
export interface GatewayRecordingObserver {
  requests: GatewayRequest[];
  replies: {
    event: "reply";
    reply: z.infer<ReturnType<typeof z.json>>;
    isError: boolean;
  }[];
  unexpectedCalls: string[];
  methods: string[];
  terminal: string[];
  usage(): z.infer<typeof usageEvent>[];
  reading(modelConfig: ChatModelOption): ReturnType<NativeRunMeter["reading"]>;
  write(
    selection: GatewayRecordingCase,
    version: string,
    directory: string,
    acpLines?: string,
  ): void;
  restore(): void;
}

/**
 * Observe the real CLI's MCP call at the private gateway's JSON-RPC boundary.
 * The application still handles the original request, with its normal signal.
 * Capture only this exact synthetic call and the runner's numeric usage events.
 */
export function observeGatewayRecording(
  selection: GatewayRecordingCase,
  allowCall = true,
  parkBeforeDispatch?: Promise<void>,
): GatewayRecordingObserver {
  const requests: GatewayRequest[] = [];
  const replies: {
    event: "reply";
    reply: z.infer<ReturnType<typeof z.json>>;
    isError: boolean;
  }[] = [];
  const unexpectedCalls: string[] = [];
  const methods: string[] = [];
  const terminal: string[] = [];
  const nativeUsage: z.infer<typeof usageEvent>[] = [];
  const handle = z
    .custom<MCPToolSourceProtocol["handleRequest"]>(
      (value) => typeof value === "function",
    )
    .parse(Reflect.get(MCPToolSourceProtocol.prototype, "handleRequest"));
  const protocol = spyOn(
    MCPToolSourceProtocol.prototype,
    "handleRequest",
  ).mockImplementation(async function (
    this: MCPToolSourceProtocol,
    request,
    signal,
  ) {
    if (["initialize", "tools/list", "tools/call"].includes(request.method)) {
      methods.push(request.method);
    }
    const observed = incomingRequestSchema.safeParse({
      ...request,
      id: typeof request.id === "string" ? "recorded-mcp-request" : request.id,
    }).data;
    const { mode, remote, deny } = selection;
    const args = observed?.params.arguments;
    if (
      request.method === "tools/call" &&
      (!allowCall ||
        !args ||
        args.callbackMode !==
          (mode === CallbackMode.APPROVE && !deny ? CallbackMode.WAIT : mode) ||
        args.instanceId !== (remote ? GATEWAY_PEER : undefined) ||
        requests.length > 0)
    ) {
      unexpectedCalls.push(
        !args
          ? "MCP tool or arguments did not match the synthetic request schema"
          : requests.length > 0
            ? "The CLI requested a second synthetic tool call"
            : "MCP callback mode or execution target differed from the selected cell",
      );
      return {
        jsonrpc: "2.0",
        id: request.id ?? null,
        error: {
          code: MCPErrorCode.INVALID_PARAMS,
          message: "Only the requested synthetic directory call is allowed.",
        },
      };
    }
    if (observed) {
      requests.push(observed);
      if (parkBeforeDispatch) {
        await parkBeforeDispatch;
        return {
          jsonrpc: "2.0",
          id: request.id ?? null,
          error: {
            code: MCPErrorCode.INVALID_REQUEST,
            message:
              "The synthetic request was parked for the cancellation probe.",
          },
        };
      }
    }
    const response = await handle.call(this, request, signal);
    if (observed) {
      const reply = mcpReply.safeParse(response.result).data;
      if (reply) {
        const value = z.json().parse(JSON.parse(reply.content[0].text));
        replies.push({
          event: "reply",
          reply: value,
          isError: reply.isError === true,
        });
      }
    }
    return response;
  });
  const observe = z
    .custom<NativeRunMeter["observe"]>((value) => typeof value === "function")
    .parse(Reflect.get(NativeRunMeter.prototype, "observe"));
  const meter = spyOn(NativeRunMeter.prototype, "observe").mockImplementation(
    function (this: NativeRunMeter, event) {
      const usage = usageEvent.safeParse(event).data;
      if (usage) {
        nativeUsage.push(usage);
      }
      if (event.type === "turn-end") {
        terminal.push(event.status);
      }
      observe.call(this, event);
    },
  );
  return {
    requests,
    replies,
    unexpectedCalls,
    methods,
    terminal,
    usage: () => [...nativeUsage],
    reading(
      modelConfig: ChatModelOption,
    ): ReturnType<NativeRunMeter["reading"]> {
      const observed = new NativeRunMeter(modelConfig);
      for (const event of nativeUsage) {
        observe.call(observed, event);
      }
      return observed.reading();
    },
    write(
      recorded: GatewayRecordingCase,
      version: string,
      directory: string,
      acpLines?: string,
    ): void {
      const recording = gatewayRecording.parse({
        ...recorded,
        format: "vibe-native-mcp-capture-1",
        model: captureModel[recorded.cli],
        version,
        request: requests[0],
        nativeUsage,
        ...(acpLines !== undefined && {
          acp: acpLines
            .trim()
            .split("\n")
            .filter(Boolean)
            .map((line) => JSON.parse(line)),
        }),
      });
      writeFileSync(
        join(directory, `${recordingName(recorded)}.json`),
        `${JSON.stringify(recording, null, 2)}\n`,
        { flag: "wx", mode: 0o600 },
      );
    },
    restore(): void {
      meter.mockRestore();
      protocol.mockRestore();
    },
  };
}
