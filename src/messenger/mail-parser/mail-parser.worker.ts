/**
 * Mail parser thread. Runs mailparser's simpleParser off the main event loop:
 * its header address parsing, quoted-printable decoding and charset conversion
 * are synchronous and stalled the server by 200-340 ms per batch (prod
 * [EventLoop] y37fecNU 12-18 libqp decode, K1gInkXs 12-17 addressparser,
 * both inside support-tickets-mail-sync).
 *
 * Keep this file free of app imports: it is started by path from src/ in the
 * production image and only needs mailparser.
 */

import { parentPort } from "node:worker_threads";

import { type Attachment, type ParsedMail, simpleParser } from "mailparser";

import type { MailParseReply, MailParseRequest } from "./mail-parser-protocol";

/**
 * Structured clone rejects functions. The attachment's release hook is the
 * only one simpleParser leaves on its result; drop it.
 */
function cloneableAttachment(attachment: Attachment): Attachment {
  return { ...attachment, release: null };
}

function cloneableMail(mail: ParsedMail): ParsedMail {
  return { ...mail, attachments: mail.attachments.map(cloneableAttachment) };
}

async function handle(request: MailParseRequest): Promise<MailParseReply> {
  if (request.kind === "warm") {
    return { id: request.id, kind: "warm" };
  }
  try {
    const raw =
      typeof request.raw === "string" ? request.raw : Buffer.from(request.raw);
    return {
      id: request.id,
      kind: "mail",
      mail: cloneableMail(await simpleParser(raw, request.options)),
    };
  } catch (error) {
    // The parser error can quote message content. Keep only the class.
    return {
      id: request.id,
      kind: "error",
      errorName: error instanceof Error ? error.name : "Error",
    };
  }
}

function post(reply: MailParseReply): void {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(reply);
}

parentPort?.on("message", (request: MailParseRequest) => {
  void handle(request).then((reply): void => {
    try {
      post(reply);
    } catch (error) {
      post({
        id: request.id,
        kind: "error",
        errorName: `clone:${error instanceof Error ? error.name : "Error"}`,
      });
    }
    return undefined;
  });
});
