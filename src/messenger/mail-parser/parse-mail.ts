/**
 * The one entry point for parsing a raw mail on the server. Every parse runs
 * in a shared worker thread so mailparser's synchronous header, charset and
 * quoted-printable work never blocks the event loop (prod [EventLoop]
 * y37fecNU 12-18 and K1gInkXs 12-17: 200-340 ms stalls in libqp/addressparser
 * during support-tickets-mail-sync).
 */

import "server-only";

import { join } from "node:path";
import { isMainThread, Worker } from "node:worker_threads";

import type { ParsedMail } from "mailparser";
import { RunningTaskRegistry } from "next-vibe/tasks/watchdog/registry";

import { getSrcDir } from "@/env/paths";

import { ownBufferChunked } from "./chunked-buffer";
import type {
  MailParseOptions,
  MailParseReply,
  MailParseRequest,
} from "./mail-parser-protocol";

export type { MailParseOptions } from "./mail-parser-protocol";

interface PendingParse {
  request: MailParseRequest;
  resolve: (reply: MailParseReply) => void;
  reject: (error: Error) => void;
}

interface MailParserWorkerState {
  worker?: Worker;
  nextId: number;
  active?: PendingParse;
  queued: Set<PendingParse>;
}

declare global {
  var __vibeMailParserQueue: MailParserWorkerState | undefined;
}

const state: MailParserWorkerState = (globalThis.__vibeMailParserQueue ??= {
  nextId: 1,
  queued: new Set(),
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
  state.active?.reject(new MailParseError(reason));
  state.active = undefined;
  for (const parse of state.queued) {
    parse.reject(new MailParseError(reason));
  }
  state.queued.clear();
}

function startWorker(): Worker {
  // The production image copies src/ next to the server output; the worker
  // file imports only mailparser.
  const worker = new Worker(
    join(getSrcDir(), "messenger/mail-parser/mail-parser.worker.ts"),
    { env: {} },
  );
  worker.on("message", (reply: MailParseReply) => {
    const parse = state.active;
    if (state.worker !== worker || parse?.request.id !== reply.id) {
      return;
    }
    state.active = undefined;
    parse.resolve(reply);
    dispatch(worker);
  });
  worker.on("error", (error: Error) => failAll(worker, `error:${error.name}`));
  worker.once("exit", (code: number) => failAll(worker, `exit:${code}`));
  worker.unref();
  return worker;
}

/**
 * Copy and send one message at a time. Queued requests retain their original
 * input and do not allocate another raw buffer or start a concurrent parser.
 */
function dispatch(worker: Worker): void {
  if (state.active) {
    return;
  }
  const parse = state.queued.values().next().value;
  if (!parse) {
    // An idle parser thread must not keep a CLI process alive.
    worker.unref();
    return;
  }
  state.queued.delete(parse);
  state.active = parse;
  worker.ref();
  void post(worker, parse.request).catch((error: Error) => {
    if (state.worker === worker && state.active === parse) {
      state.active = undefined;
      parse.reject(
        new MailParseError(
          `post:${error instanceof Error ? error.name : "Error"}`,
        ),
      );
      dispatch(worker);
    }
  });
}

async function post(worker: Worker, request: MailParseRequest): Promise<void> {
  // Transfer an owned copy, preserving the caller's possibly pooled Buffer.
  // Chunking the copy lets the event loop run between multi-MB page faults.
  const bytes =
    request.kind === "parse" && typeof request.raw !== "string"
      ? await ownBufferChunked(request.raw)
      : undefined;
  if (state.worker !== worker) {
    return;
  }
  const message =
    request.kind === "parse" && bytes
      ? { ...request, raw: new Uint8Array(bytes) }
      : request;
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads Worker.
  worker.postMessage(message, bytes ? [bytes] : []);
}

function send(request: MailParseRequest): Promise<MailParseReply> {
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
    state.queued.add({ request, resolve, reject });
    dispatch(worker);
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
 * Parse a raw RFC 822 mail off the main thread. Main-thread calls reject with
 * MailParseError and omit parser messages, which can quote message content.
 */
export async function parseMail(
  raw: Buffer | string,
  options: MailParseOptions = {},
): Promise<ParsedMail> {
  if (!isMainThread) {
    // The delivery report worker already runs off-thread and sanitizes errors
    // at its own boundary. Keep both of its MIME passes in that worker.
    const { simpleParser } = await import("mailparser");
    return simpleParser(raw, options);
  }
  const endPhase = RunningTaskRegistry.beginPhase("mail-parse:worker");
  try {
    const reply = await send({
      id: state.nextId++,
      kind: "parse",
      raw,
      options,
    });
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
