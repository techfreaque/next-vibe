import { appendFileSync } from "node:fs";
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
if (!args.includes("--input-format") || !args.includes("--strict-mcp-config")) {
  process.exitCode = 2;
} else {
  let session = "";
  let turn = "";
  let started = false;
  const reader = createInterface({ input: process.stdin });
  const result = (steerId?: string): void => {
    process.stdout.write(
      `${JSON.stringify({
        type: "result",
        subtype: steerId ? "success" : "error_during_execution",
        session_id: session,
        result: steerId ? "STEER_OK" : "",
        user_message_uuids: steerId ? [turn, steerId] : [turn],
        usage: { input_tokens: 17, output_tokens: 3 },
      })}\n`,
    );
    reader.close();
    process.stdin.pause();
  };
  reader.on("line", (line) => {
    const frame = input.parse(JSON.parse(line));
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
      return;
    }
    appendFileSync("controls.log", `${frame.message?.content}\n`);
    result(frame.uuid);
  });
}
