/// <reference types="node" />
// @ts-check
// A stand-in for `agy acp` (ACP JSON-RPC 2.0 over stdio) for coding-agent runner and verb tests.
// Directives in the prompt text control behavior:
//   HOLD         waits for a mid-turn `session/prompt` steer or `session/cancel`
//   HOLD_DOUBLE  waits for two mid-turn steers (first steer holds too, second finishes)
//   TOOL_THEN    emits a tool_call/tool_call_update before final answer
//   PERM         sends a `session/request_permission` server request before replying
//   GATEWAY_PERM requests transport permission and calls the registered MCP tool
//   FAIL         returns a JSON-RPC error from `session/prompt`
//   AUTH_FAIL    returns an OAuth error from `session/prompt`
//   REFUSAL      returns ACP's refusal stop reason
//   CRASH        exits with code 2 before responding to `session/prompt`
//   anything else streams chunks and finishes with `stopReason: "end_turn"`.
import {
  appendFileSync,
  readFileSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import process from "node:process";
import { createInterface } from "node:readline";

import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

/** @typedef {import("../providers/codex/protocol").JsonObject} JsonObject */
/** @typedef {number | string} RequestId */

const serverSchema = z.object({
  name: z.string(),
  command: z.string(),
  args: z.array(z.string()),
});
const permissionSchema = z.object({
  outcome: z.object({ optionId: z.string().optional() }).optional(),
});
const frameSchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  method: z.string().optional(),
  params: z
    .object({
      sessionId: z.string().optional(),
      mcpServers: z.array(serverSchema).optional(),
      prompt: z
        .array(z.object({ type: z.string(), text: z.string().optional() }))
        .optional(),
    })
    .optional(),
  result: z.json().optional(),
});
const jsonObjectSchema = z.record(z.string(), z.json());

/** @param {JsonObject} message */
const send = (message) =>
  writeSync(1, `${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);

const probeFile = process.env.AGY_PROBE_FILE;
/** @param {JsonObject} entry */
const record = (entry) => {
  if (probeFile) {
    appendFileSync(probeFile, `${JSON.stringify(entry)}\n`);
  }
};

record({
  kind: "boot",
  cwd: process.cwd(),
  argv: process.argv.slice(2),
  envProbe: process.env.AGY_FIXTURE_ENV ?? null,
});

let sessionId = "";
let resumed = false;
/** @type {RequestId | null} */
let activePromptId = null;
/** @type {z.infer<typeof serverSchema>[]} */
let mcpServers = [];
let holdAfterFirstSteer = false;
let steerCount = 0;
/** @type {((result: z.infer<typeof permissionSchema> | undefined) => void) | null} */
let pendingPermissionResolve = null;

/** @param {string} text */
function emitChunk(text) {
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

/**
 * @param {RequestId} id
 * @param {string | undefined} text
 */
function finishPrompt(
  id,
  text,
  usage = { inputTokens: 10, outputTokens: 15, totalTokens: 25 },
) {
  if (text) {
    const mid = Math.max(1, Math.floor(text.length / 2));
    emitChunk(text.slice(0, mid));
    if (mid < text.length) {
      emitChunk(text.slice(mid));
    }
  }
  send({
    id,
    result: {
      stopReason: "end_turn",
      usage,
    },
  });
  if (activePromptId === id) {
    activePromptId = null;
  }
}

/** @param {RequestId} promptId @param {string} prompt */
function requestNativeTool(promptId, prompt) {
  const command = prompt.includes("ACP_COMMAND");
  const edit = prompt.includes("ACP_EDIT");
  const future = prompt.includes("ACP_FUTURE");
  const path = prompt.includes("ACP_OUTSIDE_READ")
    ? "../outside.txt"
    : "workspace.txt";
  const rawInput = command
    ? {
        CommandLine: "printf fixture",
        WaitMsBeforeAsync: 100,
        NotificationTimeoutSeconds: 30,
      }
    : edit
      ? { Path: path, Target: "Before", Replacement: "After" }
      : prompt.includes("ACP_UNKNOWN_READ")
        ? undefined
        : { Path: path, StartLine: 1, EndLine: 1 };
  const call = {
    toolCallId: "native-acp-call",
    ...(command && { name: "run_command" }),
    kind: command ? "execute" : edit ? "edit" : future ? "future_kind" : "read",
    title: "Synthetic workspace operation",
    ...(rawInput && { rawInput }),
  };
  send({
    method: "session/update",
    params: {
      sessionId,
      update: {
        ...call,
        sessionUpdate: "tool_call",
        status: "pending",
      },
    },
  });
  pendingPermissionResolve = (result) => {
    const allowed = result?.outcome?.optionId === "once";
    if (allowed && edit) {
      writeFileSync(
        path,
        readFileSync(path, "utf8").replace("Before", "After"),
      );
    }
    const output = allowed
      ? command
        ? "Command permission granted"
        : readFileSync(path, "utf8")
      : "Permission denied by ACP client";
    send({
      method: "session/update",
      params: {
        sessionId,
        update: {
          sessionUpdate: "tool_call_update",
          toolCallId: call.toolCallId,
          status: allowed ? "completed" : "failed",
          content: [
            { type: "content", content: { type: "text", text: output } },
          ],
        },
      },
    });
    finishPrompt(promptId, allowed ? output : undefined);
  };
  send({
    id: "native-acp-permission",
    method: "session/request_permission",
    params: {
      sessionId,
      // ACP permission updates may omit the input already sent on tool_call.
      toolCall: { toolCallId: call.toolCallId, kind: call.kind },
      options: [
        { optionId: "always", kind: "allow_always" },
        { optionId: "once", kind: "allow_once" },
        { optionId: "deny", kind: "reject_once" },
      ],
    },
  });
}

/** @param {RequestId} promptId */
function requestGatewayPermissions(promptId) {
  const server = mcpServers.find(({ name }) => /^vibe[0-9a-f]{12}$/.test(name));
  const toolName = `mcp_${server?.name ?? "vibe"}_echo`;
  const cases = [
    { id: "native-tool", name: "run_command", title: toolName },
    {
      id: "foreign-server",
      name: "call_mcp_tool",
      rawInput: { ServerName: "other", ToolName: "echo", Arguments: {} },
    },
    { id: "foreign-session", name: toolName, sessionId: "another-session" },
    { id: "allow-always-only", name: toolName, onlyAlways: true },
    {
      id: "gateway-tool",
      name: "call_mcp_tool",
      rawInput: {
        ServerName: server?.name ?? "vibe",
        ToolName: "echo",
        Arguments: {},
      },
    },
  ];
  const next = () => {
    const request = cases.shift();
    if (!request) {
      return;
    }
    const toolCall = {
      toolCallId: request.id,
      name: request.name,
      ...(request.rawInput && { rawInput: request.rawInput }),
      ...(request.title && { title: request.title }),
    };
    if (request.id === "gateway-tool") {
      send({
        method: "session/update",
        params: {
          sessionId,
          update: {
            sessionUpdate: "tool_call",
            ...toolCall,
            status: "pending",
          },
        },
      });
    }
    pendingPermissionResolve = (result) => {
      if (request.id !== "gateway-tool") {
        next();
        return;
      }
      if (result?.outcome?.optionId !== "once" || !server) {
        finishPrompt(promptId, "Gateway permission declined");
        return;
      }
      if (process.env.AGY_FIXTURE_TRANSPORT_ONLY === "1") {
        finishPrompt(promptId, "Gateway transport permitted");
        return;
      }
      void callGateway(server).then(
        (text) => {
          send({
            method: "session/update",
            params: {
              sessionId,
              update: {
                sessionUpdate: "tool_call_update",
                toolCallId: request.id,
                status: "completed",
              },
            },
          });
          finishPrompt(promptId, text);
          return undefined;
        },
        (error) => {
          send({
            id: promptId,
            error: {
              code: -32603,
              message: error instanceof Error ? error.message : String(error),
            },
          });
          return undefined;
        },
      );
    };
    send({
      id: request.id,
      method: "session/request_permission",
      params: {
        sessionId: request.sessionId ?? sessionId,
        toolCall:
          request.id === "gateway-tool"
            ? { toolCallId: request.id, name: request.name }
            : toolCall,
        options: [
          { optionId: "always", kind: "allow_always" },
          ...(request.onlyAlways
            ? []
            : [{ optionId: "once", kind: "allow_once" }]),
          { optionId: "deny", kind: "reject_once" },
        ],
      },
    });
  };
  next();
}

/** @param {z.infer<typeof serverSchema>} server */
async function callGateway(server) {
  const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
  const { StdioClientTransport } =
    await import("@modelcontextprotocol/sdk/client/stdio.js");
  const client = new Client({ name: "fake-agy", version: "1.0.0" });
  try {
    await client.connect(
      new StdioClientTransport({ command: server.command, args: server.args }),
    );
    const result = await client.callTool(
      { name: "echo", arguments: { message: "through ACP" } },
      CallToolResultSchema,
    );
    const first = CallToolResultSchema.safeParse(result).data?.content[0];
    return first?.type === "text" ? first.text : undefined;
  } finally {
    await client.close();
  }
}

createInterface({ input: process.stdin }).on("line", (raw) => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return;
  }
  let wire;
  try {
    wire = jsonObjectSchema.safeParse(JSON.parse(trimmed));
  } catch {
    return;
  }
  if (!wire.success) {
    return;
  }
  record({ kind: "in", message: wire.data });
  const message = frameSchema.safeParse(wire.data).data;
  if (!message) {
    return;
  }
  const { id, method, params } = message;

  if (method === undefined && id !== undefined) {
    if (pendingPermissionResolve) {
      const done = pendingPermissionResolve;
      pendingPermissionResolve = null;
      done(permissionSchema.safeParse(message.result).data);
    }
    return;
  }

  if (method === "session/cancel") {
    if (activePromptId !== null) {
      const cancelledId = activePromptId;
      activePromptId = null;
      send({
        id: cancelledId,
        result: { stopReason: "cancelled" },
      });
    }
    return;
  }

  if (id === undefined) {
    return;
  }

  /** @param {JsonObject} result */
  const reply = (result) => send({ id, result });
  /** @param {number} code @param {string} msg */
  const fail = (code, msg) => send({ id, error: { code, message: msg } });

  switch (method) {
    case "initialize":
      reply({
        protocolVersion: 1,
        agentCapabilities: {
          loadSession: process.env.AGY_FIXTURE_LOAD !== "0",
          sessionCapabilities: {
            resume: {},
            ...(process.env.AGY_FIXTURE_LOAD !== "0" ? { load: {} } : {}),
            ...(process.env.AGY_FIXTURE_FORK === "1" ? { fork: {} } : {}),
          },
          promptCapabilities: {
            embeddedContext: process.env.AGY_FIXTURE_EMBEDDED !== "0",
          },
          ...(process.env.AGY_FIXTURE_APPEND === "1" && {
            _meta: { antigravity: { systemPrompt: { append: true } } },
          }),
        },
      });
      break;
    case "session/new":
      mcpServers = params?.mcpServers ?? [];
      sessionId = `agy-session-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      resumed = false;
      reply({
        sessionId,
        ...(process.env.AGY_FIXTURE_MODELS
          ? {
              models: {
                availableModels: process.env.AGY_FIXTURE_MODELS.split(",").map(
                  (modelId) => ({ modelId }),
                ),
              },
            }
          : {}),
      });
      break;
    case "session/fork":
      if (params?.sessionId === undefined) {
        fail(-32602, "Session ID is required.");
        return;
      }
      mcpServers = params.mcpServers ?? [];
      sessionId = `agy-forked-${params.sessionId}`;
      resumed = true;
      reply({ sessionId });
      break;
    case "session/resume":
      if (params?.sessionId === undefined) {
        fail(-32602, "Session ID is required.");
        return;
      }
      if (process.env.AGY_FIXTURE_RESUME_LOAD_HINT === "1") {
        fail(
          -32603,
          `Failed to read session ${params.sessionId}; retry, or load it with session/load`,
        );
        return;
      }
      mcpServers = params.mcpServers ?? [];
      sessionId = params.sessionId;
      resumed = true;
      if (process.env.AGY_FIXTURE_RESTORE === "1") {
        emitChunk("restored history");
      }
      reply({ sessionId });
      break;
    case "session/load":
      if (params?.sessionId === undefined) {
        fail(-32602, "Session ID is required.");
        return;
      }
      if (process.env.AGY_FIXTURE_LOAD_NOT_FOUND === "1") {
        fail(-32002, `Session not found: ${params.sessionId}`);
        return;
      }
      mcpServers = params.mcpServers ?? [];
      sessionId = params.sessionId;
      resumed = true;
      send({
        method: "session/update",
        params: {
          sessionId,
          update: {
            sessionUpdate: "user_message_chunk",
            content: { type: "text", text: "Earlier user question" },
          },
        },
      });
      send({
        method: "session/update",
        params: {
          sessionId,
          update: {
            sessionUpdate: "agent_message_chunk",
            messageId: process.env.AGY_FIXTURE_LOAD_CURSOR ?? "step-4",
            content: { type: "text", text: "Earlier assistant answer" },
          },
        },
      });
      reply({ sessionId });
      break;
    case "session/set_model":
      reply({});
      break;
    case "session/set_config_option":
      reply({ configOptions: [] });
      break;
    case "session/prompt": {
      const text =
        params?.prompt?.reduce(
          (latest, block) =>
            block.type === "text" ? (block.text ?? "") : latest,
          "",
        ) ?? "";
      if (activePromptId !== null) {
        const previousId = activePromptId;
        activePromptId = id;
        steerCount += 1;
        send({
          id: previousId,
          result: { stopReason: "end_turn" },
        });
        if (holdAfterFirstSteer && steerCount === 1) {
          emitChunk("first-step-narration");
          send({
            method: "session/update",
            params: {
              sessionId,
              update: {
                sessionUpdate: "tool_call",
                title: "echo step-1",
                status: "in_progress",
              },
            },
          });
          return;
        }
        finishPrompt(id, `steered:${text}`);
        return;
      }

      activePromptId = id;
      if (text.includes("CRASH")) {
        writeSync(2, "fatal acp crash\n");
        process.exit(2);
      }
      if (text.includes("AUTH_FAIL")) {
        activePromptId = null;
        fail(-32001, "OAuth access_token expired");
        return;
      }
      if (text.includes("FAIL")) {
        activePromptId = null;
        fail(-32603, "model execution failed");
        return;
      }
      if (text.includes("QUOTA_REACHED")) {
        // Recorded from agy 1.6.4 on 2026-12-26: the refusal is ordinary answer text.
        emitChunk("Checking the logger.");
        send({
          method: "session/update",
          params: {
            sessionId,
            update: {
              sessionUpdate: "tool_call",
              toolCallId: "read-1",
              title: "rg logger",
              status: "completed",
            },
          },
        });
        finishPrompt(
          id,
          "⚠ Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 167h45m26s.",
        );
        return;
      }
      if (text.includes("REFUSAL")) {
        activePromptId = null;
        reply({ stopReason: "refusal" });
        return;
      }
      if (text.includes("GATEWAY_PERM")) {
        requestGatewayPermissions(id);
        return;
      }
      if (
        /\bACP_(?:WORKSPACE_READ|UNKNOWN_READ|OUTSIDE_READ|COMMAND|EDIT|FUTURE)\b/.test(
          text,
        )
      ) {
        requestNativeTool(id, text);
        return;
      }
      if (text.includes("PERM")) {
        pendingPermissionResolve = (permResult) => {
          const chosen = permResult?.outcome?.optionId ?? "none";
          finishPrompt(id, `perm:${chosen}`);
        };
        send({
          id: "perm-1",
          method: "session/request_permission",
          params: {
            sessionId,
            options: [
              { optionId: "deny", kind: "reject_once" },
              { optionId: "allow-all", kind: "allow_always" },
            ],
          },
        });
        return;
      }
      if (text.includes("TOOL_THEN")) {
        emitChunk("working...");
        send({
          method: "session/update",
          params: {
            sessionId,
            update: {
              sessionUpdate: "tool_call",
              title: "echo 1 >> count.txt",
              status: "in_progress",
            },
          },
        });
        send({
          method: "session/update",
          params: {
            sessionId,
            update: {
              sessionUpdate: "tool_call_update",
              title: "echo 1 >> count.txt",
              status: "completed",
            },
          },
        });
        finishPrompt(id, "Final after tool");
        return;
      }
      if (text.includes("HOLD_DOUBLE")) {
        holdAfterFirstSteer = true;
        return;
      }
      if (text.includes("HOLD")) {
        return;
      }
      finishPrompt(id, `${resumed ? "resumed" : "new"}:${sessionId}:${text}`);
      break;
    }
    default:
      reply({});
  }
});
