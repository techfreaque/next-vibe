// Replay ACP model traffic while MCP uses the actual stdio bridge.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, createReadStream, writeSync } from "node:fs";
import { basename, join } from "node:path";
import { createInterface } from "node:readline";

import type { WidgetData } from "next-vibe/core/utils/json";
import type { CallbackModeValue } from "next-vibe/execute-tool/constants";
import type {
  JsonRpcRequest,
  JsonRpcResponse,
} from "next-vibe/platforms/mcp/types";
import { z } from "zod";

import type { StdioMcpServer } from "../antigravity/run";

const traceDirectory = process.env["VIBE_GATEWAY_TRACE"];
if (!traceDirectory) {
  process.stderr.write("The ACP fixture requires a trace directory.\n");
  process.exit(1);
}
const tracePath = join(traceDirectory, `${basename(process.cwd())}.ndjson`);
const rpcId = z.union([z.string(), z.number()]);
const acpMessage = z.object({
  jsonrpc: z.literal("2.0"),
  id: rpcId.optional(),
  method: z.string().optional(),
  params: z.json().optional(),
  result: z.json().optional(),
});
const mcpServerSchema: z.ZodType<StdioMcpServer> = z.object({
  name: z.string(),
  command: z.string(),
  args: z.array(z.string()),
  env: z.array(z.object({ name: z.string(), value: z.string() })),
});
const sessionParams = z.object({
  sessionId: z.string().optional(),
  mcpServers: z.array(mcpServerSchema),
});
const promptParams = z.object({
  prompt: z.array(
    z.object({
      type: z.string(),
      text: z.string().optional(),
      resource: z.object({ text: z.string().optional() }).optional(),
    }),
  ),
});
const permissionResult = z.object({
  outcome: z.object({ outcome: z.string(), optionId: z.string().optional() }),
});
const callbackModes = z.enum([
  "wait",
  "detach",
  "wakeUp",
  "endLoop",
  "approve",
] satisfies CallbackModeValue[]);
const replayCall = z.object({
  toolName: z.string(),
  input: z.record(z.string(), z.json()),
  callbackMode: callbackModes,
  instanceId: z.string().optional(),
  mcpRequestId: rpcId.optional(),
});
const mcpInitializeResult = z.object({ protocolVersion: z.string() });
const mcpCatalogResult = z.object({
  tools: z.array(z.object({ name: z.string() })),
});
const mcpCallResult = z.object({
  content: z
    .tuple([z.object({ type: z.literal("text"), text: z.string() })])
    .rest(z.json()),
  isError: z.boolean().optional(),
});
const confirmationResult = z.object({
  result: z.object({ status: z.string() }),
});

let gateway: StdioMcpServer | undefined;
let activePrompt: z.infer<typeof rpcId> | undefined;
let sessionId: string | undefined;
let approvedCall: z.infer<typeof replayCall> | undefined;
let pendingGatewayReply: { cancelled: boolean } | undefined;
let cancelUsageProbe = false;

function trace(entry: Record<string, WidgetData>): void {
  appendFileSync(tracePath, `${JSON.stringify(entry)}\n`);
}

function send(
  message: Omit<JsonRpcRequest, "jsonrpc"> | Omit<JsonRpcResponse, "jsonrpc">,
): void {
  writeSync(1, `${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
}

function readJson<T>(schema: z.ZodType<T>, line: string): T | undefined {
  try {
    return schema.safeParse(JSON.parse(line)).data;
  } catch {
    return undefined;
  }
}

function emitText(text: string): void {
  send({
    method: "session/update",
    params: {
      sessionId,
      update: {
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text },
      },
    },
  });
}

function finish(text?: string, stopReason = "end_turn"): void {
  if (activePrompt === undefined) {
    return;
  }
  if (text) {
    emitText(text);
  }
  const usage = cancelUsageProbe
    ? { inputTokens: 32_000, cachedReadTokens: 20_000, outputTokens: 131 }
    : { inputTokens: 10, outputTokens: 15, totalTokens: 25 };
  if (cancelUsageProbe) {
    trace({ event: "cancel-usage", usage });
  }
  send({
    id: activePrompt,
    result: { stopReason, usage },
  });
  activePrompt = undefined;
  cancelUsageProbe = false;
}

function failPrompt(error: string): void {
  trace({ event: "fixture-error", error });
  finish("GATEWAY_FIXTURE_ERROR");
}

async function callGateway(
  server: StdioMcpServer,
  call: z.infer<typeof replayCall>,
): Promise<void> {
  const bridge = spawn(server.command, server.args, {
    env: {
      ...process.env,
      ...Object.fromEntries(server.env.map(({ name, value }) => [name, value])),
    },
    stdio: ["pipe", "pipe", "inherit"],
  });
  const lines = createInterface({ input: bridge.stdout })[
    Symbol.asyncIterator
  ]();
  const exchange = async <T>(
    id: z.infer<typeof rpcId>,
    method: string,
    params: WidgetData,
    resultSchema: z.ZodType<T>,
  ): Promise<T> => {
    const request: JsonRpcRequest = { jsonrpc: "2.0", id, method, params };
    bridge.stdin.write(`${JSON.stringify(request)}\n`);
    const line = await lines.next();
    if (line.done) {
      return Promise.reject(new Error(`MCP closed before ${method} replied`));
    }
    const envelope = z.object({
      jsonrpc: z.literal("2.0"),
      id: z.literal(id),
      result: resultSchema,
      error: z.never().optional(),
    });
    const reply = readJson(envelope, line.value);
    if (!reply) {
      return Promise.reject(new Error(`MCP ${method} returned ${line.value}`));
    }
    return reply.result;
  };
  try {
    await exchange(
      "fixture-initialize",
      "initialize",
      {
        protocolVersion: "2025-11-25",
        capabilities: {},
        clientInfo: { name: "gateway-replay", version: "1" },
      },
      mcpInitializeResult,
    );
    bridge.stdin.write(
      '{"jsonrpc":"2.0","method":"notifications/initialized"}\n',
    );
    const catalog = await exchange(
      "fixture-catalog",
      "tools/list",
      {},
      mcpCatalogResult,
    );
    const names = catalog.tools.map(({ name }) => name);
    trace({ event: "catalog", names });
    if (!names.includes("execute-tool")) {
      return Promise.reject(new Error("MCP did not advertise execute-tool"));
    }
    const pending = { cancelled: false };
    pendingGatewayReply = pending;
    const { mcpRequestId, ...args } = call;
    const { content, isError } = await exchange(
      mcpRequestId ?? 3,
      "tools/call",
      {
        name: "execute-tool",
        arguments: args,
      },
      mcpCallResult,
    );
    const reply = readJson(z.json(), content[0].text);
    if (reply === undefined) {
      return Promise.reject(new Error("Gateway tool reply was not valid JSON"));
    }
    trace({ event: "reply", reply, isError: isError === true });
    // Leave terminal ACP prompts open until the gateway interrupts the CLI.
    if (
      !pending.cancelled &&
      call.callbackMode !== "approve" &&
      call.callbackMode !== "endLoop" &&
      confirmationResult.safeParse(reply).data?.result.status !==
        "waiting_for_confirmation"
    ) {
      finish(isError ? "GATEWAY_REJECTED" : "GATEWAY_DISPATCHED");
    }
    return undefined;
  } finally {
    bridge.stdin.end();
    bridge.kill();
  }
}

function handlePermission(
  id: z.infer<typeof rpcId> | undefined,
  result: WidgetData,
): void {
  const outcome = permissionResult.safeParse(result).data?.outcome;
  if (id === "local-permission") {
    trace({ event: "permission", outcome });
    if (!gateway || outcome?.outcome !== "cancelled") {
      finish("GATEWAY_PERMISSION_FIXTURE_ERROR");
      return;
    }
    send({
      id: "gateway-permission",
      method: "session/request_permission",
      params: {
        sessionId,
        toolCall: {
          toolCallId: "gateway-execute-tool",
          name: `mcp_${gateway.name}_execute-tool`,
          title: "Execute Vibe tool",
          kind: "execute",
          status: "pending",
        },
        options: [
          { optionId: "remember", kind: "allow_always", name: "Always allow" },
          { optionId: "once", kind: "allow_once", name: "Allow once" },
        ],
      },
    });
    return;
  }
  if (id !== "gateway-permission") {
    return;
  }
  trace({ event: "gateway-permission", outcome });
  if (outcome?.optionId !== "once" || !gateway) {
    trace({
      event: "fixture-error",
      error: "The registered gateway did not receive allow_once",
    });
    finish("GATEWAY_PERMISSION_FIXTURE_ERROR");
    return;
  }
  if (!approvedCall) {
    finish("GATEWAY_PERMISSION_OK");
    return;
  }
  void callGateway(gateway, approvedCall)
    .catch((error: Error): void => failPrompt(error.message))
    .finally((): void => {
      const cancelled = pendingGatewayReply?.cancelled;
      pendingGatewayReply = undefined;
      if (cancelled) {
        finish(undefined, "cancelled");
      }
    });
}

function handleLine(raw: string): void {
  const message = readJson(acpMessage, raw);
  if (!message) {
    process.stderr.write("Invalid ACP fixture frame.\n");
    process.exit(1);
  }
  const { id, method, params } = message;
  const reply = (result: WidgetData): void => {
    if (id !== undefined) {
      send({ id, result });
    }
  };
  switch (method) {
    case "initialize":
      reply({
        protocolVersion: 1,
        agentCapabilities: {
          sessionCapabilities: { resume: {} },
          promptCapabilities: { embeddedContext: true },
          _meta: { antigravity: { systemPrompt: { append: true } } },
        },
      });
      break;
    case "session/new":
    case "session/resume": {
      const opened = sessionParams.safeParse(params).data;
      if (!opened) {
        reply(null);
        break;
      }
      gateway = opened.mcpServers.find(({ name }) =>
        /^vibe[0-9a-f]{12}$/.test(name),
      );
      sessionId = opened.sessionId ?? randomUUID();
      reply({ sessionId });
      break;
    }
    case "session/set_model":
    case "session/set_config_option":
      reply({});
      break;
    case "session/prompt": {
      activePrompt = id;
      const prompt = promptParams.safeParse(params).data?.prompt;
      if (!prompt) {
        failPrompt("Invalid ACP prompt parameters");
        break;
      }
      // The state of the turn precedes what the person wrote.
      const current =
        prompt
          .findLast(({ type }) => type === "text")
          ?.text?.split("</system-reminder>\n\n")
          .at(-1) ?? "";
      if (current === "GATEWAY_CANCEL_REPLAY") {
        cancelUsageProbe = true;
        emitText("GATEWAY_PARTIAL_ANSWER");
        break;
      }
      const directive = /(?:^|\n)GATEWAY_REPLAY ([\w-]+)$/.exec(current)?.[1];
      if (!directive && current !== "GATEWAY_PERMISSION_REPLAY") {
        const seenResult = prompt
          .map(({ text, resource }) => text ?? resource?.text ?? "")
          .some((value) => value.includes("responsePath"));
        trace({ event: "continuation", seenResult });
        finish(
          seenResult ? "GATEWAY_RESUMED_WITH_RESULT" : "GATEWAY_MISSING_RESULT",
        );
        break;
      }
      approvedCall = directive
        ? readJson(replayCall, Buffer.from(directive, "base64url").toString())
        : undefined;
      if (directive && !approvedCall) {
        failPrompt("Invalid gateway replay tool arguments");
        break;
      }
      send({
        id: "local-permission",
        method: "session/request_permission",
        params: {
          sessionId,
          toolCall: {
            toolCallId: "terminal-permission",
            name: "terminal",
            title: "Terminal",
            kind: "execute",
            status: "pending",
          },
          options: [{ optionId: "allow", kind: "allow_once", name: "Allow" }],
        },
      });
      break;
    }
    case "session/cancel":
      trace({ event: "cancel" });
      // ACP cancellation can arrive while the stdio bridge is forwarding the
      // socket reply. Keep reading the outstanding call before settling ACP.
      if (pendingGatewayReply) {
        pendingGatewayReply.cancelled = true;
      } else {
        finish(undefined, "cancelled");
      }
      break;
    default:
      if (method === undefined) {
        handlePermission(id, message.result);
      } else if (id !== undefined) {
        send({
          id,
          error: { code: -32601, message: `Unexpected ACP method: ${method}` },
        });
      }
  }
}

trace({ event: "boot", args: process.argv.slice(2) });
createInterface({
  input: createReadStream("/dev/stdin", { fd: 0, autoClose: false }),
}).on("line", handleLine);
