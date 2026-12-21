/**
 * The one entry point for parsing a raw mail on the server. Every parse runs
 * in a shared worker thread so mailparser's synchronous header, charset and
 * quoted-printable work never blocks the event loop (prod [EventLoop]
 * y37fecNU 12-18 and K1gInkXs 12-17: 200-340 ms stalls in libqp/addressparser
 * during support-tickets-mail-sync).
 */

import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import type { ParsedMail } from "mailparser";
import { RunningTaskRegistry } from "next-vibe/tasks/watchdog/registry";

import { getSrcDir } from "@/env/paths";

import { BUFFER_COPY_SLICE_BYTES, ownBufferChunked } from "./chunked-buffer";
import type {
  MailParseOptions,
  MailParseReply,
  MailParseRequest,
} from "./mail-parser-protocol";

export type { MailParseOptions } from "./mail-parser-protocol";

interface PendingParse {
  resolve: (reply: MailParseReply) => void;
  reject: (error: Error) => void;
}

interface MailParserWorkerState {
  worker?: Worker;
  nextId: number;
  pending: Map<number, PendingParse>;
}

declare global {
  var __vibeMailParserWorker: MailParserWorkerState | undefined;
}

const state: MailParserWorkerState = (globalThis.__vibeMailParserWorker ??= {
  nextId: 1,
  pending: new Map(),
});

export class MailParseError extends Error {
  constructor(reason: string) {
    super(`Mail parser worker failed (${reason})`);
    this.name = "MailParseError";
  }
}

function failAll(worker: Worker, reason: string): void {
  if (state.worker !== worker) {
    return;
  }
  state.worker = undefined;
  const pending = [...state.pending.values()];
  state.pending.clear();
  for (const parse of pending) {
    parse.reject(new MailParseError(reason));
  }
}

function startWorker(): Worker {
  // The production image copies src/ next to the server output; the worker
  // file imports only mailparser.
  const worker = new Worker(
    join(getSrcDir(), "messenger/mail-parser/mail-parser.worker.ts"),
    { env: {} },
  );
  worker.on("message", (reply: MailParseReply) => {
    const parse = state.pending.get(reply.id);
    if (!parse) {
      return;
    }
    state.pending.delete(reply.id);
    if (state.pending.size === 0) {
      // An idle parser thread must not keep a CLI process alive.
      worker.unref();
    }
    parse.resolve(reply);
  });
  worker.on("error", (error: Error) => failAll(worker, `error:${error.name}`));
  worker.once("exit", (code: number) => failAll(worker, `exit:${code}`));
  worker.unref();
  return worker;
}

function send(
  request: MailParseRequest,
  transfer: ArrayBuffer[] = [],
): Promise<MailParseReply> {
  let worker: Worker;
  try {
    worker = state.worker ??= startWorker();
  } catch (error) {
    return Promise.reject(
      new MailParseError(
        `start:${error instanceof Error ? error.name : "Error"}`,
      ),
    );
  }
  return new Promise<MailParseReply>((resolve, reject) => {
    state.pending.set(request.id, { resolve, reject });
    worker.ref();
    try {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads Worker.
      worker.postMessage(request, transfer);
    } catch (error) {
      state.pending.delete(request.id);
      reject(
        new MailParseError(
          `post:${error instanceof Error ? error.name : "Error"}`,
        ),
      );
    }
  });
}

/** Structured clone turns each attachment Buffer into a plain Uint8Array. */
function rehydrate(mail: ParsedMail): ParsedMail {
  for (const attachment of mail.attachments) {
    const content: Uint8Array = attachment.content;
    attachment.content = Buffer.from(
      content.buffer,
      content.byteOffset,
      content.byteLength,
    );
  }
  return mail;
}

/**
 * Parse a raw RFC 822 mail off the main thread. Rejects with MailParseError
 * when mailparser fails (only the error class is kept: parser errors can
 * quote message content) or the worker dies.
 */
export async function parseMail(
  raw: Buffer | string,
  options: MailParseOptions = {},
): Promise<ParsedMail> {
  const endPhase = RunningTaskRegistry.beginPhase("mail-parse:worker");
  try {
    // Copy once into an ArrayBuffer of its own (the caller keeps its Buffer,
    // which may be a pooled slice) and transfer it: a structured clone copied
    // the whole mail again on this thread (prod [EventLoop] 5UNrcYvC 12-19
    // 03:33: 102 ms stall in support-tickets-mail-sync on the raw copy), and
    // a synchronous copy of a multi-MB mail faults thousands of pages in one
    // turn (prod [EventLoop] y37fecNU 12-20 15:16: 437 ms stall).
    const bytes =
      typeof raw === "string"
        ? undefined
        : raw.byteLength <= BUFFER_COPY_SLICE_BYTES
          ? ((): ArrayBuffer => {
              const own = new ArrayBuffer(raw.byteLength);
              new Uint8Array(own).set(raw);
              return own;
            })()
          : await ownBufferChunked(raw);
    const reply = await send(
      {
        id: state.nextId++,
        kind: "parse",
        raw: bytes ? new Uint8Array(bytes) : raw,
        options,
      },
      bytes ? [bytes] : [],
    );
    if (reply.kind === "mail") {
      return rehydrate(reply.mail);
    }
    return Promise.reject(
      new MailParseError(
        reply.kind === "error"
          ? `parse:${reply.errorName}`
          : "unexpected-reply",
      ),
    );
  } finally {
    endPhase();
  }
}

/**
 * Start the parser thread and load mailparser there before the node serves
 * traffic, so the first mail sync after a deploy waits on nothing cold.
 */
export function warmMailParserWorker(): Promise<void> {
  return send({ id: state.nextId++, kind: "warm" }).then((reply) =>
    reply.kind === "warm"
      ? undefined
      : Promise.reject(new MailParseError("unexpected-reply")),
  );
}

/** Stop the parser thread (tests, process shutdown). */
export async function closeMailParserWorker(): Promise<void> {
  const worker = state.worker;
  if (!worker) {
    return;
  }
  failAll(worker, "closed");
  await worker.terminate();
}
