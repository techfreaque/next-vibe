import { type MessagePort, parentPort, workerData } from "node:worker_threads";

import { z } from "zod";

import { type ImportTextResult, readImportText } from "./archive";
import { parseChatExportFiles, type ParsedChatMessage } from "./parser";
import {
  ATTACHMENT_NAME_PLACEHOLDER,
  type ImportWorkerEvent,
  type ImportWorkerInput,
} from "./worker-protocol";

const MSG_BATCH_BYTES = 512 * 1024;

async function send(
  port: MessagePort,
  event: ImportWorkerEvent,
): Promise<void> {
  const received = Promise.withResolvers<void>();
  port.once("message", () => received.resolve());
  port.postMessage(event);
  await received.promise;
}

async function run(port: MessagePort, input: ImportWorkerInput): Promise<void> {
  const decoded: ImportTextResult =
    "bytes" in input
      ? readImportText(input.bytes)
      : { ok: true, texts: [input.text] };
  if (!decoded.ok) {
    port.postMessage({
      type: "invalid-file",
      failure: decoded,
    } satisfies ImportWorkerEvent);
    return;
  }
  const { labels } = input;
  const parsed = parseChatExportFiles(decoded.texts, {
    image: labels.image,
    attachment: (name) =>
      name
        ? labels.attachmentTemplate.replaceAll(
            ATTACHMENT_NAME_PLACEHOLDER,
            () => name,
          )
        : labels.attachmentUnnamed,
    truncated: labels.truncated,
  });
  if (!parsed.ok) {
    port.postMessage({
      type: "invalid-file",
      failure: parsed,
    } satisfies ImportWorkerEvent);
    return;
  }

  await send(port, {
    type: "ready",
    source: parsed.source,
    conversationCount: parsed.conversations.length,
    skipped: parsed.skipped,
  });
  for (const { messages, ...details } of parsed.conversations) {
    await send(port, { type: "conversation", details });
    let batch: ParsedChatMessage[] = [];
    let bytes = 0;
    for (const message of messages) {
      const messageBytes = Buffer.byteLength(message.content, "utf8");
      if (batch.length > 0 && bytes + messageBytes > MSG_BATCH_BYTES) {
        await send(port, { type: "messages", messages: batch });
        batch = [];
        bytes = 0;
      }
      batch.push(message);
      bytes += messageBytes;
    }
    if (batch.length > 0) {
      await send(port, { type: "messages", messages: batch });
    }
    await send(port, { type: "conversation-end" });
  }
  port.postMessage({ type: "done" } satisfies ImportWorkerEvent);
}

if (parentPort) {
  const port = parentPort;
  const labels = z.object({
    image: z.string(),
    attachmentTemplate: z.string(),
    attachmentUnnamed: z.string(),
    truncated: z.string(),
  });
  const input = z
    .union([
      z.object({ bytes: z.instanceof(Uint8Array), labels }),
      z.object({ text: z.string(), labels }),
    ])
    .safeParse(workerData);
  if (input.success) {
    void run(port, input.data).catch(() => {
      port.postMessage({ type: "worker-failed" } satisfies ImportWorkerEvent);
    });
  } else {
    port.postMessage({ type: "worker-failed" } satisfies ImportWorkerEvent);
  }
}
