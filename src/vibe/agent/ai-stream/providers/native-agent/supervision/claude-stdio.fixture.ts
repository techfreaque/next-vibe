import { spawn } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createInterface } from "node:readline";

import { z } from "zod";

const input = z.object({
  type: z.string(),
  uuid: z.string().optional(),
  session_id: z.string().optional(),
  message: z.object({ content: z.string() }).optional(),
  request_id: z.string().optional(),
});
const args = process.argv.slice(2);
const gatewayReply = z.object({
  isError: z.literal(false).optional(),
  content: z.array(z.object({ text: z.string() })).optional(),
});

function reportTasks(count: number): void {
  const tasks = Array.from({ length: count }, () => ({ task_id: "task" }));
  process.stdout.write(
    `${JSON.stringify({ type: "system", subtype: "background_tasks_changed", tasks })}\n`,
  );
}

/** Use the configured MCP stdio bridge and leave the CLI turn open after the reply. */
async function dispatchGateway(waitForTool: boolean): Promise<void> {
  const config = z
    .object({
      mcpServers: z.object({
        vibe: z.object({ command: z.string(), args: z.array(z.string()) }),
      }),
    })
    .parse(
      JSON.parse(
        readFileSync(args[args.indexOf("--mcp-config") + 1] ?? "", "utf8"),
      ),
    );
  const { command, args: bridgeArgs } = config.mcpServers.vibe;
  const bridge = spawn(command, bridgeArgs, {
    stdio: ["pipe", "pipe", "inherit"],
  });
  const closed = Promise.withResolvers<void>();
  bridge.once("close", () => closed.resolve());
  const lines = createInterface({ input: bridge.stdout });
  const responses = lines[Symbol.asyncIterator]();
  const send = (
    method: string,
    params: z.input<ReturnType<typeof z.json>>,
    id?: number,
  ): void => {
    bridge.stdin.write(
      `${JSON.stringify({ jsonrpc: "2.0", method, params, id })}\n`,
    );
  };
  try {
    send(
      "initialize",
      {
        protocolVersion: "2025-11-25",
        capabilities: {},
        clientInfo: { name: "native-restart", version: "1" },
      },
      1,
    );
    expectReply(await responses.next(), 1);
    send("notifications/initialized", {});
    send(
      "tools/call",
      {
        name: "execute-tool",
        arguments: {
          toolName: "cortex-mkdir",
          input: { path: "/documents/native-restart-fixture" },
          callbackMode: waitForTool ? "wait" : "detach",
        },
      },
      2,
    );
    const reply = expectReply(await responses.next(), 2);
    if (waitForTool) {
      writeFileSync("unexpected-gateway-reply", JSON.stringify(reply));
      return;
    }
    const task = z
      .object({ taskId: z.string() })
      .parse(JSON.parse(reply.content?.[0]?.text ?? "null"));
    writeFileSync("gateway-task-id", task.taskId);
  } finally {
    bridge.stdin.end();
    lines.close();
    bridge.kill();
    await closed.promise;
  }
}

function expectReply(
  line: IteratorResult<string>,
  id: number,
): z.infer<typeof gatewayReply> {
  return z
    .object({ id: z.literal(id), result: gatewayReply })
    .parse(JSON.parse(line.done ? "null" : line.value)).result;
}

if (!args.includes("--input-format") || !args.includes("--strict-mcp-config")) {
  process.exitCode = 2;
} else {
  let session = "";
  let turn = "";
  let started = false;
  let keepsGoing = false;
  const reader = createInterface({ input: process.stdin });
  const write = (steerId?: string, finalText?: string): void => {
    process.stdout.write(
      `${JSON.stringify({
        type: "result",
        subtype: steerId || finalText ? "success" : "error_during_execution",
        session_id: session,
        result: finalText ?? (steerId ? "STEER_OK" : ""),
        user_message_uuids: steerId ? [turn, steerId] : [turn],
        usage: { input_tokens: 17, output_tokens: 3 },
      })}\n`,
    );
  };
  const result = (steerId?: string, finalText?: string): void => {
    write(steerId, finalText);
    reader.close();
    process.stdin.pause();
  };
  const emitReady = (): void => {
    process.stdout.write(
      `${JSON.stringify({
        type: "stream_event",
        session_id: session,
        event: {
          type: "content_block_delta",
          index: 0,
          delta: { type: "text_delta", text: "READY" },
        },
      })}\n`,
    );
  };
  reader.on("line", (line) => {
    const frame = input.parse(JSON.parse(line));
    if (frame.type === "control_request" && keepsGoing) {
      return;
    }
    if (frame.type === "control_request") {
      appendFileSync("controls.log", "interrupt\n");
      process.stdout.write(
        `${JSON.stringify({
          type: "control_response",
          response: { subtype: "success", request_id: frame.request_id },
        })}\n`,
      );
      result();
      return;
    }
    if (!started) {
      started = true;
      appendFileSync("starts.log", "start\n");
      turn = frame.uuid ?? "";
      session = frame.session_id ?? "";
      if (frame.message?.content.includes("Leave a detached command.")) {
        keepsGoing = frame.message.content.includes("Ignore every stop.");
        if (keepsGoing) {
          process.on("SIGTERM", () => undefined);
        }
        const command = spawn("sleep", ["300"], {
          detached: true,
          stdio: "ignore",
        });
        command.unref();
        writeFileSync("command-pid", String(command.pid));
      }
      if (frame.message?.content.startsWith("Work in the background.")) {
        reportTasks(1);
        write(undefined, "STILL_WAITING");
        if (frame.message.content.includes("Finish it.")) {
          setTimeout(() => {
            reportTasks(0);
            emitReady();
            result(undefined, "ALL_DONE");
          }, 300);
        }
        return;
      }
      const waitForTool =
        frame.message?.content.includes(
          "Hold the synthetic gateway fixture.",
        ) === true;
      if (
        waitForTool ||
        frame.message?.content.includes("Run the synthetic gateway fixture.")
      ) {
        if (waitForTool) {
          emitReady();
        }
        void dispatchGateway(waitForTool)
          .then(async () => {
            if (waitForTool) {
              result(undefined, "UNEXPECTED_GATEWAY_REPLY");
              return undefined;
            }
            emitReady();
            while (!existsSync("release-gateway-turn")) {
              await Bun.sleep(25);
            }
            result(undefined, "GATEWAY_OK");
            return undefined;
          })
          .catch((error: Error) => {
            if (waitForTool) {
              result(undefined, "GATEWAY_DISCONNECTED");
            } else {
              process.stderr.write(error.message);
              result();
            }
          });
      } else {
        emitReady();
      }
      return;
    }
    appendFileSync("controls.log", `${frame.message?.content}\n`);
    if (frame.message?.content === "TOO_LATE") {
      const receipt = (state: string): boolean =>
        process.stdout.write(
          `${JSON.stringify({ type: "command_lifecycle", command_uuid: frame.uuid, state })}\n`,
        );
      receipt("queued");
      write(undefined, "FIRST_ANSWER");
      receipt("started");
      turn = frame.uuid ?? "";
      result(undefined, "SECOND_ANSWER");
      return;
    }
    result(frame.uuid);
  });
}
