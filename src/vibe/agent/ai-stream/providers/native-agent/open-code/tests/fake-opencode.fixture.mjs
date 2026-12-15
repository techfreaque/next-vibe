import { createReadStream, writeSync } from "node:fs";
import { createInterface } from "node:readline";

const scenario = process.argv[2];
const model = process.argv[3];
const sessionId = "ses_synthetic";
let promptId;
let requests = 0;

const send = (payload) => {
  writeSync(1, `${JSON.stringify({ jsonrpc: "2.0", ...payload })}\n`);
};
const reply = (id, result) => send({ id, result });
const update = (kind, text, session = sessionId) =>
  send({
    method: "session/update",
    params: {
      sessionId: session,
      update: { sessionUpdate: kind, content: { type: "text", text } },
    },
  });
const fail = () => process.exit(2);

createInterface({ input: createReadStream("", { fd: 0 }) }).on(
  "line",
  (line) => {
    const { id, method, params, result, error } = JSON.parse(line);
    switch (method) {
      case "initialize":
        if (
          params.clientCapabilities.terminal ||
          params.clientCapabilities.fs.readTextFile
        ) {
          fail();
        }
        reply(id, {
          protocolVersion: 1,
          _meta: {
            opencode: {
              version: scenario === "wrong-version" ? "unverified" : "test",
            },
          },
        });
        return;
      case "session/new":
        if (
          scenario === "wrong-version" ||
          params.cwd !== "/workspace" ||
          params.mcpServers.length
        ) {
          fail();
        }
        reply(id, {
          sessionId,
          models: {
            currentModelId: scenario === "wrong-model" ? "other/model" : model,
          },
          modes: { currentModeId: "build" },
        });
        return;
      case "session/prompt":
        if (
          ++requests !== 1 ||
          scenario === "wrong-model" ||
          params.sessionId !== sessionId ||
          params.prompt[0].text.trim().startsWith("/") ||
          !params.prompt[0].text.includes("Current user message:\n/compact")
        ) {
          fail();
        }
        promptId = id;
        if (scenario === "interrupt") {
          update("agent_message_chunk", "partial");
          return;
        }
        if (scenario === "tool") {
          update("tool_call", "attempted host tool");
          return;
        }
        if (scenario === "output-limit") {
          update("agent_message_chunk", "a".repeat(33 * 1024));
          return;
        }
        if (scenario === "bad-frame") {
          writeSync(1, "not JSON\n");
          return;
        }
        if (scenario === "permission") {
          send({
            id: "host-permission",
            method: "session/request_permission",
            params: { sessionId },
          });
          return;
        }
        update("agent_message_chunk", "foreign", "other-session");
        update("agent_thought_chunk", "Think.");
        update("agent_message_chunk", "Safe");
        update("agent_message_chunk", " answer");
        reply(id, {
          stopReason: "end_turn",
          ...(scenario === "no-usage"
            ? {}
            : {
                usage: {
                  inputTokens: 10,
                  outputTokens: 3,
                  cachedReadTokens: 2,
                },
              }),
        });
        return;
      case undefined:
        if (id === "host-permission") {
          if (result?.outcome?.outcome !== "cancelled") {
            fail();
          }
          send({
            id: "host-terminal",
            method: "terminal/create",
            params: { sessionId, command: "true" },
          });
        } else if (id === "host-terminal") {
          if (error?.code !== -32601) {
            fail();
          }
          update("agent_message_chunk", "Host access denied");
          reply(promptId, {
            stopReason: "end_turn",
            usage: { inputTokens: 3, outputTokens: 3 },
          });
        } else {
          fail();
        }
        return;
      default:
        fail();
    }
  },
);
