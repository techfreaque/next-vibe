// The capture wrapper forwards both streams and records only safe ACP metadata.
import { spawn } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

import { z } from "zod";

import {
  acpMcpTarget,
  acpToolShape,
  acpToolSignature,
} from "./gateway-acp-signature";

const [binary, tracePath, ...args] = process.argv.slice(2);
if (!binary || !tracePath) {
  process.stderr.write(
    "The ACP capture wrapper needs a binary and trace path.\n",
  );
  process.exit(1);
}
writeFileSync(tracePath, "", { mode: 0o600 });
const outputPath = tracePath;
const parkPermission = args[0] === "--park-acp-permission";

const id = z.union([z.number(), z.string()]);
const frame = z.object({
  id: id.optional(),
  method: z.string().optional(),
  params: z.json().optional(),
  result: z.json().optional(),
});
const registration = z.object({
  mcpServers: z.array(z.object({ name: z.string(), command: z.string() })),
});
const optionKind = z.enum([
  "allow_once",
  "allow_always",
  "reject_once",
  "reject_always",
]);
const permission = z.object({
  toolCall: z.object({
    name: z.string().nullish(),
    rawInput: z.json().optional(),
  }),
  options: z.array(z.object({ optionId: z.string(), kind: optionKind })),
});
const decision = z.object({
  outcome: z.object({
    outcome: z.enum(["selected", "cancelled"]),
    optionId: z.string().optional(),
  }),
});
const toolUpdate = z.object({
  update: z.object({
    sessionUpdate: z.enum(["tool_call", "tool_call_update"]),
    name: z.string().nullish(),
    rawInput: z.json().optional(),
    status: z
      .enum(["pending", "in_progress", "completed", "failed"])
      .optional(),
  }),
});
const textUpdate = z.object({
  update: z.object({
    sessionUpdate: z.literal("agent_message_chunk"),
    content: z.object({ type: z.literal("text"), text: z.string().min(1) }),
  }),
});
const promptResult = z.object({
  stopReason: z
    .enum([
      "cancelled",
      "end_turn",
      "max_tokens",
      "max_turn_requests",
      "refusal",
      "stop_sequence",
    ])
    .optional(),
  usage: z
    .object({
      inputTokens: z.number().optional(),
      outputTokens: z.number().optional(),
      input_tokens: z.number().optional(),
      output_tokens: z.number().optional(),
    })
    .optional(),
});

const waiting = new Map<z.infer<typeof id>, z.infer<typeof permission>>();
let gatewayName: string | undefined;
let promptId: z.infer<typeof id> | undefined;
let sawText = false;
let sawCancel = false;
let parkedLine: string | undefined;
function readFrame(line: string): z.infer<typeof frame> | undefined {
  try {
    return frame.safeParse(JSON.parse(line)).data;
  } catch {
    // CLI diagnostics outside JSON-RPC are forwarded and excluded from captures.
    return undefined;
  }
}

function record(event: z.infer<ReturnType<typeof z.json>>): void {
  appendFileSync(outputPath, `${JSON.stringify(event)}\n`);
}

function gatewayTool(name: string | null | undefined): boolean {
  const prefix = gatewayName && `mcp_${gatewayName}_`;
  return Boolean(
    prefix &&
    name?.startsWith(prefix) &&
    /^[a-z0-9._-]+$/i.test(name.slice(prefix.length)),
  );
}

const child = spawn(binary, parkPermission ? args.slice(1) : args, {
  stdio: ["pipe", "pipe", "inherit"],
});
child.on("error", (error) => {
  const reason = "code" in error ? String(error.code) : error.name;
  process.stderr.write(`ACP capture child could not start: ${reason}\n`);
  process.exitCode = 1;
});
child.stdin.on("error", (error) => {
  if (!("code" in error) || error.code !== "EPIPE") {
    process.stderr.write("ACP capture child input failed.\n");
    process.exitCode = 1;
  }
});
// The caller signals the process group. Drain the actual CLI until it exits.
process.on("SIGTERM", () => undefined);
process.on("SIGINT", () => undefined);
child.on("close", (code) => {
  input.close();
  output.close();
  process.stdin.unpipe(child.stdin);
  process.stdin.pause();
  process.exitCode ||= code ?? 1;
});

const input = createInterface({ input: process.stdin, crlfDelay: Infinity }).on(
  "line",
  (line) => {
    const message = readFrame(line);
    if (parkPermission) {
      child.stdin.write(`${line}\n`);
    }
    if (!message) {
      return;
    }
    if (message.method === "session/prompt") {
      promptId = message.id;
      sawCancel = false;
      sawText = false;
    } else if (message.method === "session/cancel") {
      sawCancel = true;
      record({ event: "session/cancel" });
      if (parkedLine) {
        // The real ACP client receives the still-unanswered request after
        // sending cancel. Its normal interrupted-run guard can now deny it.
        process.stdout.write(`${parkedLine}\n`);
        parkedLine = undefined;
      }
    }
    if (
      message.method === "session/new" ||
      message.method === "session/resume"
    ) {
      gatewayName = registration
        .safeParse(message.params)
        .data?.mcpServers.find(({ name }) =>
          /^vibe[0-9a-f]{12}$/.test(name),
        )?.name;
      record({
        event: message.method,
        gatewayConfigured: gatewayName !== undefined,
      });
    }
    const request =
      message.id === undefined ? undefined : waiting.get(message.id);
    const result = decision.safeParse(message.result).data?.outcome;
    if (request && result && message.id !== undefined) {
      waiting.delete(message.id);
      record({
        event: "permission-decision",
        gateway: gatewayTool(request.toolCall.name),
        signature: acpToolSignature(request.toolCall.name, gatewayName),
        target: acpMcpTarget(request.toolCall.rawInput, gatewayName),
        outcome: result.outcome,
        selectedKind:
          request.options.find(({ optionId }) => optionId === result.optionId)
            ?.kind ?? null,
      });
    }
  },
);
const output = createInterface({ input: child.stdout, crlfDelay: Infinity }).on(
  "line",
  (line) => {
    const message = readFrame(line);
    if (
      message?.id !== undefined &&
      message.id === promptId &&
      !message.method
    ) {
      const result = promptResult.safeParse(message.result).data;
      record({
        event: "prompt-result",
        reason: result?.stopReason ?? "other",
        reportedUsage:
          (result?.usage?.inputTokens ??
            result?.usage?.outputTokens ??
            result?.usage?.input_tokens ??
            result?.usage?.output_tokens) !== undefined,
        afterCancel: sawCancel,
      });
      promptId = undefined;
    }
    if (
      message?.method === "session/request_permission" &&
      message.id !== undefined
    ) {
      const request = permission.safeParse(message.params).data;
      if (request) {
        waiting.set(message.id, request);
        record({
          event: "permission-request",
          gateway: gatewayTool(request.toolCall.name),
          signature: acpToolSignature(request.toolCall.name, gatewayName),
          target: acpMcpTarget(request.toolCall.rawInput, gatewayName),
          shape: acpToolShape(message.params, "toolCall"),
          kinds: request.options.map(({ kind }) => kind),
        });
        if (
          parkPermission &&
          !sawCancel &&
          !parkedLine &&
          request.toolCall.name === "call_mcp_tool"
        ) {
          parkedLine = line;
          record({ event: "permission-parked" });
          return;
        }
      } else {
        record({
          event: "permission-unrecognized",
          shape: acpToolShape(message.params, "toolCall"),
        });
      }
    } else if (message?.method === "session/update") {
      if (!sawText && textUpdate.safeParse(message.params).success) {
        sawText = true;
        record({ event: "assistant-text" });
      }
      const update = toolUpdate.safeParse(message.params).data?.update;
      if (update) {
        record({
          event: update.sessionUpdate,
          gateway: gatewayTool(update.name),
          signature: acpToolSignature(update.name, gatewayName),
          target: acpMcpTarget(update.rawInput, gatewayName),
          shape: acpToolShape(message.params, "update"),
          status: update.status ?? null,
        });
      }
    }
    if (parkPermission) {
      process.stdout.write(`${line}\n`);
    }
  },
);
if (parkPermission) {
  input.on("close", () => child.stdin.end());
} else {
  process.stdin.pipe(child.stdin);
  child.stdout.pipe(process.stdout, { end: false });
}
