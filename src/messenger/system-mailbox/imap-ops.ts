/**
 * System Mailbox IMAP Operations
 * Thin promise wrappers over the `imap` client already used by the messenger
 * IMAP stack (same library, same parser): append-to-Sent, list INBOX, read one.
 */

import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import type Imap from "imap";
import type { Attachment, ParsedMail } from "mailparser";
import { beginPhase } from "next-vibe/tasks/watchdog/phase-tracker";

import { concatBuffersChunked } from "@/messenger/mail-parser/chunked-buffer";
import { parseMail } from "@/messenger/mail-parser/parse-mail";
import { createImap } from "@/messenger/providers/email/imap-client/safe-imap";

import { MAIL_ATTACHMENT_BASE64 } from "./attachment-fields";
import type { SystemMailboxConfig } from "./config";
import {
  forwardedOriginal,
  hasForwardedOriginal,
  mailParserOptions,
  mailReferences,
  mailSender,
} from "./forwarded-mail";
import { mailBodyText } from "./html-text";

export const SNIPPET_LENGTH = 160;

/**
 * Parse mails one at a time with a macrotask turn between them. mailparser
 * resolves through microtasks only, so a Promise.all over a fetched batch ran
 * every parse back to back without letting timers or proxy I/O in (prod
 * [EventLoop] 4b939968 12-11: 121 ms in parseMailHeaderInfo, mail-sync).
 */
export async function parseInTurns<TItem, TResult>(
  items: readonly TItem[],
  parse: (item: TItem) => Promise<TResult>,
): Promise<TResult[]> {
  const results: TResult[] = [];
  for (const [index, item] of items.entries()) {
    if (index > 0) {
      await yieldToEventLoop();
    }
    results.push(await parse(item));
  }
  return results;
}

export interface InboxMessageSummary {
  uid: number;
  from: string;
  forwardedFrom?: string | undefined;
  subject: string;
  date: string;
  snippet: string;
  unread: boolean;
  answered: boolean;
}

export interface InboxMessageAttachment {
  partId: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface InboxMessageAttachmentContent extends InboxMessageAttachment {
  content: Buffer;
}

export interface InboxMessageAttachmentsResult {
  uid: number;
  uidValidity: number;
  attachments: InboxMessageAttachmentContent[];
}

export interface InboxMessageFull extends InboxMessageSummary {
  uidValidity: number;
  to: string;
  messageId: string;
  bodyText: string;
  replyAddress: string | null;
  references: string[];
  unresolvedForward?: boolean | undefined;
  forwarded?:
    | { messageId: string; date: Date; subject: string; references: string[] }
    | undefined;
  attachments: InboxMessageAttachment[];
}

export interface InboxListing {
  uidValidity: number;
  unreadCount: number;
  matchingCount: number;
  nextBeforeUid?: number;
  messages: InboxMessageSummary[];
}

type InboxPhase = "connect" | "open" | "search" | "fetch" | "parse";
type AppendPhase = "connect" | "list" | "append";

class InboxOperationError extends Error {
  constructor(
    readonly phase: InboxPhase,
    cause: Error,
  ) {
    super("IMAP inbox operation failed", { cause });
  }
}

class AppendOperationError extends Error {
  constructor(
    readonly phase: AppendPhase,
    cause: Error,
  ) {
    super("IMAP append operation failed", { cause });
  }
}

function protocolCode(value: string | undefined): string | null {
  return value && /^[a-z][a-z0-9_-]{0,39}$/i.test(value) ? value : null;
}

/** Record protocol categories without server text, message content or credentials. */
export function describeInboxFailure(
  config: SystemMailboxConfig["imap"],
  error: Error,
): {
  phase: InboxPhase | "unknown";
  kind: string;
  source: string | null;
  status: string | null;
  responseCode: string | null;
  socketCodes: string[];
} {
  const cause =
    error instanceof InboxOperationError && error.cause instanceof Error
      ? error.cause
      : error;
  const detail = describeImapFailure(config, cause);
  const kind = cause.message.startsWith("IMAP login did not finish within ")
    ? "login-deadline"
    : cause.message === "IMAP connection closed before login" ||
        cause.message === "IMAP connection closed"
      ? "disconnected"
      : cause.message === "IMAP inbox does not support persistent message UIDs"
        ? "missing-persistent-uids"
        : cause instanceof RangeError
          ? "range-error"
          : cause instanceof TypeError
            ? "type-error"
            : "imap-error";
  return {
    phase: error instanceof InboxOperationError ? error.phase : "unknown",
    kind,
    source: protocolCode(detail.source),
    status: protocolCode(detail.status),
    responseCode: protocolCode(detail.responseCode),
    socketCodes: (detail.socketCodes ?? []).filter(
      (code) => protocolCode(code) !== null,
    ),
  };
}

export function makeSnippet(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, SNIPPET_LENGTH);
}

const CONNECT_DEADLINE_MS = 30_000;

export function describeImapFailure(
  config: SystemMailboxConfig["imap"],
  error: Error,
): {
  host: string;
  port: number;
  tls: boolean;
  responseText: string;
  status: string | undefined;
  responseCode: string | undefined;
  source: string | undefined;
  socketCodes?: string[];
} {
  const escapedPassword = config.password.replace(/[\\"]/g, "\\$&");
  const redact = (text: string): string =>
    [escapedPassword, config.password, config.username].reduce(
      (redacted, credential) =>
        credential ? redacted.replaceAll(credential, "[redacted]") : redacted,
      text,
    );

  // A dual-stack connect can reject with an empty AggregateError.message.
  // Keep the socket codes without collecting any remote addresses.
  const failures = error instanceof AggregateError ? error.errors : [error];
  const socketCodes = new Set<string>();
  for (const failure of failures) {
    if (
      failure instanceof Error &&
      "code" in failure &&
      typeof failure.code === "string" &&
      /^(?:E[A-Z0-9_]{2,35}|ERR_[A-Z0-9_]{2,32})$/.test(failure.code)
    ) {
      socketCodes.add(redact(failure.code));
    }
  }

  return {
    host: config.host,
    port: config.port,
    tls: config.secure,
    responseText: redact(error.message || error.name),
    ...(socketCodes.size ? { socketCodes: [...socketCodes] } : {}),
    status:
      "type" in error && typeof error.type === "string"
        ? redact(error.type)
        : undefined,
    responseCode:
      "textCode" in error && typeof error.textCode === "string"
        ? redact(error.textCode)
        : undefined,
    source:
      "source" in error && typeof error.source === "string"
        ? redact(error.source)
        : undefined,
  };
}

export function describeSentFailure(
  config: SystemMailboxConfig["imap"],
  error: Error,
): ReturnType<typeof describeImapFailure> & { phase: AppendPhase | "unknown" } {
  const cause =
    error instanceof AppendOperationError && error.cause instanceof Error
      ? error.cause
      : error;
  return {
    phase: error instanceof AppendOperationError ? error.phase : "unknown",
    ...describeImapFailure(config, cause),
  };
}

function connect(
  config: SystemMailboxConfig["imap"],
  verifyTls: boolean,
  deadlineMs = CONNECT_DEADLINE_MS,
): Promise<Imap> {
  return new Promise<Imap>((resolve, reject) => {
    const options = {
      user: config.username,
      password: config.password,
      host: config.host,
      port: config.port,
      tls: config.secure,
      tlsOptions: { rejectUnauthorized: verifyTls, servername: config.host },
      connTimeout: Math.min(15_000, deadlineMs),
      authTimeout: Math.min(10_000, deadlineMs),
      socketTimeout: 15000,
    };
    const imap = createImap(options);
    // Hard deadline: a DNS lookup that never settles must not hold a task
    // for the watchdog's 15 minutes (seen in prod with an invalid host).
    const cleanup = (): void => {
      clearTimeout(deadline);
      imap.off("ready", ready);
      imap.off("error", failed);
      imap.off("close", closed);
    };
    const ready = (): void => {
      cleanup();
      resolve(imap);
    };
    const failed = (error: Error): void => {
      cleanup();
      reject(error);
      imap.destroy();
    };
    const closed = (): void => {
      failed(new Error("IMAP connection closed before login"));
    };
    const deadline = setTimeout(() => {
      failed(new Error(`IMAP login did not finish within ${deadlineMs} ms`));
    }, deadlineMs);
    imap.once("ready", ready);
    imap.once("error", failed);
    imap.once("close", closed);
    imap.connect();
  });
}

async function withImap<T>(
  config: SystemMailboxConfig["imap"],
  fn: (imap: Imap) => Promise<T>,
  verifyTls = false,
): Promise<T> {
  const imap = await connect(config, verifyTls);
  return withConnectedImap(imap, fn);
}

async function withConnectedImap<T>(
  imap: Imap,
  fn: (imap: Imap) => Promise<T>,
): Promise<T> {
  try {
    const disconnected = Promise.withResolvers<never>();
    imap.once("error", disconnected.reject);
    imap.once("close", () =>
      disconnected.reject(new Error("IMAP connection closed")),
    );
    return await Promise.race([disconnected.promise, fn(imap)]);
  } finally {
    imap.end();
  }
}

function findSpecialUseFolder(
  boxes: Imap.MailBoxes | null | undefined,
  specialUse: "sent" | "drafts",
  parent?: string,
): string | undefined {
  for (const [name, box] of Object.entries(boxes ?? {})) {
    const path =
      parent === undefined ? name : `${parent}${box.delimiter}${name}`;
    const attributes = box.attribs?.map((attribute) =>
      attribute.replace(/^\\/, "").toLowerCase(),
    );
    if (attributes?.includes(specialUse) && !attributes.includes("noselect")) {
      return path;
    }
    const child = findSpecialUseFolder(box.children, specialUse, path);
    if (child) {
      return child;
    }
  }
  return undefined;
}

function getSpecialUseFolder(
  imap: Imap,
  folder: "Sent" | "Drafts",
): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    imap.getBoxes((err, boxes) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(
        findSpecialUseFolder(boxes, folder === "Sent" ? "sent" : "drafts") ??
          folder,
      );
    });
  });
}

/** Append a raw RFC822 message to the Sent folder (flagged \Seen). */
export function appendToSent(
  config: SystemMailboxConfig["imap"],
  raw: Buffer,
): Promise<string> {
  return appendToFolder(config, raw, "Sent", ["\\Seen"]);
}

export function appendToDrafts(
  config: SystemMailboxConfig["imap"],
  raw: Buffer,
): Promise<string> {
  return appendToFolder(config, raw, "Drafts", ["\\Draft"]);
}

function appendToFolder(
  config: SystemMailboxConfig["imap"],
  raw: Buffer,
  specialUse: "Sent" | "Drafts",
  flags: string[],
): Promise<string> {
  let phase: AppendPhase = "connect";
  return withImap(
    config,
    async (imap) => {
      phase = "list";
      const folder = await getSpecialUseFolder(imap, specialUse);
      phase = "append";
      await new Promise<void>((resolve, reject) => {
        imap.append(raw, { mailbox: folder, flags }, (err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      });
      return folder;
    },
    true,
  ).catch((error: Error) =>
    Promise.reject(new AppendOperationError(phase, error)),
  );
}

function openMailFolder(
  imap: Imap,
  folder: string,
  readOnly: boolean,
): Promise<Imap.Box> {
  return new Promise<Imap.Box>((resolve, reject) => {
    imap.openBox(folder, readOnly, (err, box) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(box);
    });
  });
}

function openInbox(imap: Imap, readOnly = true): Promise<Imap.Box> {
  return openMailFolder(imap, "INBOX", readOnly);
}

async function openUidInbox(
  imap: Imap,
  readOnly = true,
  folder: DatedMailFolder = "inbox",
): Promise<Imap.Box> {
  const box =
    folder === "sent"
      ? await openMailFolder(
          imap,
          await getSpecialUseFolder(imap, "Sent"),
          readOnly,
        )
      : await openInbox(imap, readOnly);
  if (
    !box.persistentUIDs ||
    !Number.isInteger(box.uidvalidity) ||
    box.uidvalidity < 1
  ) {
    return Promise.reject(
      new Error("IMAP inbox does not support persistent message UIDs"),
    );
  }
  return box;
}

type SearchCriterion =
  | string
  | [string, ...(SearchCriterion | Date | number)[]];

function searchUids(
  imap: Imap,
  criteria: SearchCriterion[],
): Promise<number[]> {
  return new Promise<number[]>((resolve, reject) => {
    imap.search(criteria, (err, uids) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(uids);
    });
  });
}

/** IMAP HEADER searches are substring matches. Verify the direct parent. */
export function findSentReply(
  config: SystemMailboxConfig["imap"],
  messageId: string,
): Promise<{ subject: string; date: Date } | null> {
  return withImap(
    config,
    async (imap) => {
      const folder = await getSpecialUseFolder(imap, "Sent");
      if (
        folder === "Sent" &&
        !(await listMailboxPaths(imap)).includes(folder)
      ) {
        return null;
      }
      await openMailFolder(imap, folder, true);
      const candidates = await searchUids(imap, [
        [
          "OR",
          ["HEADER", "IN-REPLY-TO", messageId],
          ["HEADER", "REFERENCES", messageId],
        ],
      ]);
      for (let start = 0; start < candidates.length; start += 50) {
        const headers = await fetchRaw(
          imap,
          candidates.slice(start, start + 50),
          "HEADER.FIELDS (SUBJECT DATE IN-REPLY-TO REFERENCES)",
        );
        for (const header of headers) {
          const mail = await parseMail(header.raw, mailParserOptions);
          const answersParent = mail.inReplyTo
            ? mail.inReplyTo.split(/\s+/).includes(messageId)
            : mailReferences(mail).at(-1) === messageId;
          if (answersParent) {
            return {
              subject: mail.subject ?? "",
              date: mail.date ?? header.receivedAt,
            };
          }
        }
      }
      return null;
    },
    true,
  );
}

export function markInboxAnswered(
  config: SystemMailboxConfig["imap"],
  messageId: string | undefined,
  inbound?: { uid: number; uidValidity: number },
): Promise<void> {
  return withImap(
    config,
    async (imap) => {
      const box = await openUidInbox(imap, false);
      const uids = new Set<number>();
      if (messageId) {
        const matching = await searchUids(imap, [
          ["HEADER", "MESSAGE-ID", messageId],
        ]);
        const headers = await fetchRaw(
          imap,
          matching,
          "HEADER.FIELDS (MESSAGE-ID)",
        );
        for (const header of headers) {
          const mail = await parseMail(header.raw, mailParserOptions);
          if (mail.messageId === messageId) {
            uids.add(header.uid);
          }
        }
      }
      // The selected inbox item can be a forwarded copy or have no Message-ID.
      if (inbound && box.uidvalidity === inbound.uidValidity) {
        uids.add(inbound.uid);
      }
      if (uids.size > 0) {
        await new Promise<void>((resolve, reject) => {
          imap.addFlags([...uids], "\\Answered", (error) =>
            error ? reject(error) : resolve(),
          );
        });
      }
    },
    true,
  );
}

interface FetchedRaw {
  uid: number;
  flags: string[];
  raw: Buffer;
  receivedAt: Date;
}

async function fetchRaw(
  imap: Imap,
  uids: number[],
  bodies = "",
): Promise<FetchedRaw[]> {
  if (uids.length === 0) {
    return [];
  }
  const pending: (Omit<FetchedRaw, "raw"> & { chunks: Buffer[] })[] = [];
  // Name the IMAP parser window separately from buffer assembly and MIME parsing.
  const endFetch = beginPhase(
    bodies === "" ? "mail-imap:fetch-bodies" : "mail-imap:fetch-headers",
    50,
  );
  await new Promise<void>((resolve, reject) => {
    const fetch = imap.fetch(uids, { bodies, markSeen: false });
    fetch.on("message", (msg) => {
      const chunks: Buffer[] = [];
      let uid = 0;
      let flags: string[] = [];
      let receivedAt = new Date(0);
      msg.on("body", (stream) => {
        stream.on("data", (chunk: Buffer) => chunks.push(chunk));
      });
      msg.once("attributes", (attrs: Imap.ImapMessageAttributes) => {
        uid = attrs.uid;
        flags = attrs.flags;
        receivedAt = attrs.date;
      });
      msg.once("end", () => {
        pending.push({ uid, flags, chunks, receivedAt });
      });
    });
    fetch.once("error", (err: Error) => reject(err));
    fetch.once("end", resolve);
  }).finally(endFetch);
  const out: FetchedRaw[] = [];
  for (const { chunks, ...item } of pending) {
    out.push({ ...item, raw: await concatBuffersChunked(chunks) });
  }
  return out;
}

export function extractParsedAttachments(
  attachments: readonly Attachment[],
): InboxMessageAttachmentContent[] {
  const used = new Map<string, number>();
  return attachments.map((attachment, index) => {
    const base = attachment.partId?.trim() || String(index + 1);
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    const partId = seen === 0 ? base : `${base}-${seen + 1}`;
    return {
      partId,
      filename: attachment.filename?.trim() ?? "",
      mimeType:
        attachment.contentType?.trim().toLowerCase() ||
        "application/octet-stream",
      size: attachment.content.length,
      content: attachment.content,
    };
  });
}

async function parseFull(
  item: FetchedRaw,
  uidValidity: number,
  forwarder?: string,
): Promise<InboxMessageFull> {
  // textAsHtml and inlined cid: data-URI images are never read; skipping both
  // avoids linkify and updateImageLinks base64-inlining on the event loop.
  const parsed = await parseMail(item.raw, mailParserOptions);
  const isForward = Boolean(
    forwarder &&
    mailSender(parsed) === forwarder &&
    hasForwardedOriginal(parsed),
  );
  const original = isForward ? await forwardedOriginal(parsed) : null;
  const originalSender = original && mailSender(original);
  const text = mailBodyText(original ?? parsed);
  const replyTo = (parsed.replyTo ?? parsed.from)?.value;
  const attachments: InboxMessageAttachment[] = extractParsedAttachments(
    parsed.attachments,
  ).map(({ partId, filename, mimeType, size }) => ({
    partId,
    filename,
    mimeType,
    size,
  }));
  return {
    uid: item.uid,
    uidValidity,
    from: parsed.from?.text ?? "",
    to: Array.isArray(parsed.to)
      ? parsed.to.map((a) => a.text).join(", ")
      : (parsed.to?.text ?? ""),
    subject: parsed.subject ?? "",
    date: (parsed.date ?? item.receivedAt).toISOString(),
    messageId: parsed.messageId ?? "",
    snippet: makeSnippet(text),
    unread: !item.flags.includes("\\Seen"),
    answered: item.flags.includes("\\Answered"),
    bodyText: text,
    replyAddress: replyTo?.length === 1 ? (replyTo[0]?.address ?? null) : null,
    references: mailReferences(parsed),
    unresolvedForward: isForward && !original,
    ...(originalSender &&
      original?.date && {
        forwardedFrom: originalSender,
        forwarded: {
          messageId: original.messageId?.trim() ?? "",
          date: original.date,
          subject: original.subject ?? "",
          references: mailReferences(original),
        },
      }),
    attachments,
  };
}

/** Newest-first INBOX summaries. Filtering happens server-side before the limit. */
export function listInbox(
  config: SystemMailboxConfig["imap"],
  options: {
    limit: number;
    unreadOnly: boolean;
    forwarder?: string;
    beforeUid?: number;
    messageId?: string;
    search?: string;
    folder?: DatedMailFolder;
  },
): Promise<InboxListing> {
  let phase: InboxPhase = "connect";
  return withImap(
    config,
    async (imap) => {
      phase = "open";
      const box = await openUidInbox(imap, true, options.folder ?? "inbox");
      phase = "search";
      const unseen = await searchUids(imap, ["UNSEEN"]);
      const filters: SearchCriterion[] = [
        options.unreadOnly ? "UNSEEN" : "ALL",
      ];
      if (options.messageId) {
        filters.push(["HEADER", "MESSAGE-ID", options.messageId]);
      }
      if (options.search) {
        filters.push(["TEXT", options.search]);
      }
      const uids =
        filters.length > 1 || !options.unreadOnly
          ? await searchUids(imap, filters)
          : unseen;
      const { beforeUid } = options;
      const eligible =
        beforeUid === undefined ? uids : uids.filter((uid) => uid < beforeUid);
      const newest = eligible.toSorted((a, b) => b - a).slice(0, options.limit);
      const nextBeforeUid =
        eligible.length > newest.length ? newest.at(-1) : undefined;
      // Keep IMAP UID SEARCH / FETCH commands bounded (50 UIDs per chunk) when
      // callers ask for up to 200 messages at once.
      const chunks: number[][] = [];
      for (let i = 0; i < newest.length; i += MARK_SEEN_CHUNK) {
        chunks.push(newest.slice(i, i + MARK_SEEN_CHUNK));
      }
      // Keep previews bounded even when the most recent messages carry large attachments.
      const small: number[] = [];
      const forwardUids: number[] = [];
      for (const chunk of chunks) {
        small.push(
          ...(await searchUids(imap, [
            ["UID", ...chunk],
            ["SMALLER", 64_000],
          ])),
        );
        if (options.forwarder) {
          forwardUids.push(
            ...(await searchUids(imap, [
              ["UID", ...chunk],
              ["FROM", options.forwarder],
            ])),
          );
        }
      }
      const previewUids = new Set(small);
      const fullUids = new Set([...small, ...forwardUids]);
      phase = "fetch";
      const previews: FetchedRaw[] = [];
      const headers: FetchedRaw[] = [];
      for (const chunk of chunks) {
        const previewChunk = chunk.filter((uid) => previewUids.has(uid));
        if (previewChunk.length > 0) {
          previews.push(...(await fetchRaw(imap, previewChunk)));
        }
        const headerChunk = chunk.filter((uid) => !fullUids.has(uid));
        if (headerChunk.length > 0) {
          headers.push(
            ...(await fetchRaw(
              imap,
              headerChunk,
              "HEADER.FIELDS (FROM TO SUBJECT DATE)",
            )),
          );
        }
      }
      phase = "parse";
      const parsed = await parseInTurns([...previews, ...headers], (message) =>
        parseFull(message, box.uidvalidity, options.forwarder),
      );
      // A forward can have a large attached original. Read those one at a time.
      for (const uid of forwardUids.filter(
        (candidate) => !previewUids.has(candidate),
      )) {
        phase = "fetch";
        const [message] = await fetchRaw(imap, [uid]);
        if (message) {
          phase = "parse";
          parsed.push(
            await parseFull(message, box.uidvalidity, options.forwarder),
          );
        }
      }
      const messages = parsed
        .toSorted((a, b) => b.uid - a.uid)
        .map((m): InboxMessageSummary => ({
          uid: m.uid,
          from: m.from,
          forwardedFrom: m.forwardedFrom,
          subject: m.subject,
          date: m.date,
          snippet: m.snippet,
          unread: m.unread,
          answered: m.answered,
        }));
      return {
        uidValidity: box.uidvalidity,
        unreadCount: unseen.length,
        matchingCount: uids.length,
        ...(nextBeforeUid === undefined ? {} : { nextBeforeUid }),
        messages,
      };
    },
    true,
  ).catch((error: Error) =>
    Promise.reject(new InboxOperationError(phase, error)),
  );
}

/** One mailbox message by UID, or null when it does not exist. */
export function readInboxMessage(
  config: SystemMailboxConfig["imap"],
  uid: number,
  forwarder?: string,
  folder?: DatedMailFolder,
): Promise<InboxMessageFull | null> {
  let phase: InboxPhase = "connect";
  return withImap(
    config,
    async (imap) => {
      phase = "open";
      const box = await openUidInbox(imap, true, folder);
      phase = "fetch";
      const fetched = await fetchRaw(imap, [uid]);
      const message = fetched.find((item) => item.uid === uid);
      phase = "parse";
      return message
        ? await parseFull(message, box.uidvalidity, forwarder)
        : null;
    },
    true,
  ).catch((error: Error) =>
    Promise.reject(new InboxOperationError(phase, error)),
  );
}

/** Attachments with decoded bytes of one INBOX message by UID, or null when missing. */
export function readInboxMessageAttachments(
  config: SystemMailboxConfig["imap"],
  uid: number,
  expected?: { folder: string; uidValidity: number; messageId: string },
): Promise<InboxMessageAttachmentsResult | null> {
  let phase: InboxPhase = "connect";
  return withImap(
    config,
    async (imap) => {
      phase = "open";
      const box = expected
        ? await openMailFolder(imap, expected.folder, true)
        : await openUidInbox(imap);
      if (
        expected &&
        (!box.persistentUIDs || box.uidvalidity !== expected.uidValidity)
      ) {
        return null;
      }
      phase = "fetch";
      const fetched = await fetchRaw(imap, [uid]);
      const message = fetched.find((item) => item.uid === uid);
      if (!message) {
        return null;
      }
      phase = "parse";

      const parsed = await parseMail(message.raw, {
        skipTextToHtml: true,
        skipHtmlToText: true,
        keepCidLinks: true,
        skipImageLinks: true,
      });
      if (expected && parsed.messageId !== expected.messageId) {
        return null;
      }
      return {
        uid: message.uid,
        uidValidity: box.uidvalidity,
        attachments: extractParsedAttachments(parsed.attachments),
      };
    },
    true,
  ).catch((error: Error) =>
    Promise.reject(new InboxOperationError(phase, error)),
  );
}

/** UIDs per SEARCH/STORE command when marking mail \\Seen. */
export const MARK_SEEN_CHUNK = 50;

/** Returns null when the IDs belong to a previous incarnation of the INBOX. */
export function markInboxSeen(
  config: SystemMailboxConfig["imap"],
  uidValidity: number,
  uids: number[],
): Promise<number[] | null> {
  return withImap(
    config,
    async (imap) => {
      const box = await openUidInbox(imap, false);
      if (box.uidvalidity !== uidValidity) {
        return null;
      }

      // One SEARCH/STORE per chunk keeps each command line short, so any
      // number of IDs is marked over the one connection.
      const marked: number[] = [];
      for (let start = 0; start < uids.length; start += MARK_SEEN_CHUNK) {
        const chunk = uids.slice(start, start + MARK_SEEN_CHUNK);
        const found = new Set(await searchUids(imap, [["UID", ...chunk]]));
        const existing = chunk.filter((uid) => found.has(uid));
        if (existing.length === 0) {
          continue;
        }
        await new Promise<void>((resolve, reject) => {
          imap.addFlags(existing, "\\Seen", (error) =>
            error ? reject(error) : resolve(),
          );
        });
        const seen = new Set(
          await searchUids(imap, [["UID", ...existing], "SEEN"]),
        );
        marked.push(...existing.filter((uid) => seen.has(uid)));
      }
      return marked;
    },
    true,
  );
}

/** Every selectable mailbox path ("INBOX", "Archive/2026", ...). */
function listMailboxPaths(imap: Imap): Promise<string[]> {
  return new Promise<string[]>((resolve, reject) => {
    imap.getBoxes((err, boxes) => {
      if (err) {
        reject(err);
        return;
      }
      const paths: string[] = [];
      const walk = (tree: Imap.MailBoxes | null, prefix: string): void => {
        if (!tree) {
          return;
        }
        for (const [name, box] of Object.entries(tree)) {
          const path = `${prefix}${name}`;
          // node-imap reports "NOSELECT"; some servers keep the backslash.
          const selectable = !box.attribs.some(
            (a) => a.replace("\\", "").toUpperCase() === "NOSELECT",
          );
          if (selectable) {
            paths.push(path);
          }
          if (box.children) {
            walk(box.children, `${path}${box.delimiter}`);
          }
        }
      };
      walk(boxes, "");
      resolve(paths);
    });
  });
}

/**
 * Permanently deletes every message with this Message-ID from every mailbox
 * of the account (INBOX, archive folders, Trash): flag \Deleted, then
 * UID EXPUNGE of exactly those messages. Used to erase review mails that
 * carry identity documents. Returns how many messages were deleted.
 */
export function deleteMailByMessageId(
  config: SystemMailboxConfig["imap"],
  messageId: string,
): Promise<number> {
  return withImap(
    config,
    async (imap) => {
      let deleted = 0;
      for (const path of await listMailboxPaths(imap)) {
        await new Promise<void>((resolve, reject) => {
          imap.openBox(path, false, (err) => (err ? reject(err) : resolve()));
        });
        const uids = await searchUids(imap, [
          ["HEADER", "MESSAGE-ID", messageId],
        ]);
        if (uids.length === 0) {
          continue;
        }
        await new Promise<void>((resolve, reject) => {
          imap.addFlags(uids, "\\Deleted", (error) =>
            error ? reject(error) : resolve(),
          );
        });
        await new Promise<void>((resolve, reject) => {
          imap.expunge(uids, (error) => (error ? reject(error) : resolve()));
        });
        deleted += uids.length;
      }
      return deleted;
    },
    true,
  );
}

export interface TakenMail {
  uid: number;
  from: string;
  subject: string;
  date: Date;
  bodyText: string;
}

/**
 * Newest UNSEEN INBOX mail whose sender contains `fromIncludes` and which
 * arrived at or after `notBefore`. The mail is flagged \Seen before it is
 * returned, so a one-time code is consumed exactly once. Null when none match.
 */
export function takeNewestUnseenMail(
  config: SystemMailboxConfig["imap"],
  options: { fromIncludes: string; notBefore: Date },
): Promise<TakenMail | null> {
  return withImap(config, async (imap) => {
    const box = await openInbox(imap, false);
    const uids = await searchUids(imap, ["UNSEEN"]);
    const fetched = await fetchRaw(imap, uids.slice(-20));
    const parsed = await parseInTurns(fetched, (message) =>
      parseFull(message, box.uidvalidity),
    );
    const match = parsed
      .filter(
        (m) =>
          m.from.toLowerCase().includes(options.fromIncludes.toLowerCase()) &&
          new Date(m.date).getTime() >= options.notBefore.getTime(),
      )
      .toSorted((a, b) => b.uid - a.uid)[0];
    if (!match) {
      return null;
    }
    await new Promise<void>((resolve, reject) => {
      imap.addFlags(match.uid, "\\Seen", (error) =>
        error ? reject(error) : resolve(),
      );
    });
    return {
      uid: match.uid,
      from: match.from,
      subject: match.subject,
      date: new Date(match.date),
      bodyText: match.bodyText,
    };
  });
}

// Raise the version when the matching improves: recent reports are read once more.
const DELIVERY_REPORT_CHECKED = "DeliveryReportRecordedV4";
const DELIVERY_REPORT_LIMIT = 50;
const DELIVERY_REPORT_MAX_BYTES = 5_000_000;
const DELIVERY_REPORT_CONNECT_MS = 24_000;

/** Reads by UID without changing flags until the caller has processed the report. */
export async function visitDeliveryReports(
  configs: readonly SystemMailboxConfig["imap"][],
  onConnectionFailure: (
    config: SystemMailboxConfig["imap"],
    error: Error,
    timing: { attempt: number; elapsedMs: number; budgetMs: number },
  ) => void,
  since: Date,
  visit: (message: FetchedRaw) => Promise<{ markSeen: boolean } | null>,
): Promise<boolean> {
  let connection: Imap | null = null;
  // Share one connection budget across all candidates. Keep time for a scan
  // under the one-minute cron timeout, even when a provider never responds.
  const deadline = Date.now() + DELIVERY_REPORT_CONNECT_MS;
  for (let index = 0; index < configs.length; index++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      break;
    }
    const config = configs[index];
    const attemptMs = Math.ceil(remaining / (configs.length - index));
    const startedAt = performance.now();
    connection = await connect(config, true, attemptMs).catch(
      (error: Error) => {
        onConnectionFailure(config, error, {
          attempt: index + 1,
          elapsedMs: Math.round(performance.now() - startedAt),
          budgetMs: attemptMs,
        });
        return null;
      },
    );
    if (connection) {
      break;
    }
  }
  if (!connection) {
    return false;
  }
  await withConnectedImap(connection, async (imap) => {
    const folders = await listMailboxPaths(imap);
    // Mail rules can file DSNs in a subfolder before they reach INBOX.
    let remaining = DELIVERY_REPORT_LIMIT;
    for (const folder of [
      "INBOX",
      ...folders.filter((name) => name.toUpperCase() !== "INBOX"),
    ]) {
      if (!remaining) {
        break;
      }
      const box = await openMailFolder(imap, folder, false);
      const supportsKeyword = box.newKeywords;
      const candidates = (
        await searchUids(imap, [
          ["SINCE", since],
          ["SMALLER", DELIVERY_REPORT_MAX_BYTES],
          supportsKeyword ? ["UNKEYWORD", DELIVERY_REPORT_CHECKED] : "UNSEEN",
          [
            "OR",
            ["HEADER", "Content-Type", "multipart/report"],
            [
              "OR",
              ["HEADER", "X-Failed-Recipients", ""],
              ["OR", ["FROM", "mailer-daemon"], ["FROM", "postmaster"]],
            ],
          ],
        ])
      )
        .toSorted((a, b) => b - a)
        .slice(0, remaining);
      remaining -= candidates.length;
      for (let offset = 0; offset < candidates.length; offset += 5) {
        const messages = await fetchRaw(
          imap,
          candidates.slice(offset, offset + 5),
        );
        for (const message of messages) {
          const outcome = await visit(message);
          if (
            !supportsKeyword &&
            outcome?.markSeen &&
            !message.flags.includes("\\Seen")
          ) {
            await new Promise<void>((resolve, reject) => {
              imap.addFlags(message.uid, "\\Seen", (err) =>
                err ? reject(err) : resolve(),
              );
            });
          }
          if (outcome && supportsKeyword) {
            await new Promise<void>((resolve, reject) => {
              imap.addKeywords(message.uid, DELIVERY_REPORT_CHECKED, (err) =>
                err ? reject(err) : resolve(),
              );
            });
          }
        }
      }
    }
  });
  return true;
}

/** Largest mail the subject-tag scan reads (bigger ones stay for a human). */
const TAGGED_MAIL_MAX_BYTES =
  Math.ceil(MAIL_ATTACHMENT_BASE64 * 1.03) + 1_000_000;

/**
 * Reads UNSEEN INBOX mails whose subject contains `subjectIncludes`, newest
 * first, at most `limit`, without changing any flag on its own. `visit`
 * decides per mail: `markSeen` flags it \Seen (handled); everything else
 * stays exactly as it was; `stop` ends the scan after this mail. `readOnly`
 * opens the INBOX without write access (dry runs). Returns how many mails
 * were visited.
 */
export function visitUnseenMailBySubject(
  config: SystemMailboxConfig["imap"],
  options: { subjectIncludes: string; limit: number; readOnly: boolean },
  visit: (raw: Buffer) => Promise<{ markSeen: boolean; stop: boolean }>,
): Promise<number> {
  let phase: InboxPhase = "connect";
  return withImap(
    config,
    async (imap) => {
      phase = "open";
      await openUidInbox(imap, options.readOnly);
      phase = "search";
      const uids = (
        await searchUids(imap, [
          "UNSEEN",
          ["SUBJECT", options.subjectIncludes],
          ["SMALLER", TAGGED_MAIL_MAX_BYTES],
        ])
      )
        .toSorted((a, b) => b - a)
        .slice(0, options.limit);
      let visited = 0;
      for (const uid of uids) {
        phase = "fetch";
        const [message] = await fetchRaw(imap, [uid]);
        if (!message || message.uid !== uid) {
          continue;
        }
        phase = "parse";
        const outcome = await visit(message.raw);
        visited++;
        if (outcome.markSeen && !options.readOnly) {
          await new Promise<void>((resolve, reject) => {
            imap.addFlags(uid, "\\Seen", (error) =>
              error ? reject(error) : resolve(),
            );
          });
        }
        if (outcome.stop) {
          break;
        }
      }
      return visited;
    },
    true,
  ).catch((error: Error) =>
    Promise.reject(new InboxOperationError(phase, error)),
  );
}

/** Which folder a dated scan reads. */
export type DatedMailFolder = "inbox" | "sent";

/** Header fields of one mail, read without its body. */
export interface MailHeaderInfo {
  uid: number;
  /** Message-ID header; empty when the mail has none. */
  messageId: string;
  /** Sender addresses, lower case. */
  fromAddresses: string[];
  /** Display name of the first sender, or null. */
  fromName: string | null;
  /** To and Cc addresses, lower case. */
  recipientAddresses: string[];
  subject: string;
  /** Date header, else the server's arrival time. */
  date: Date;
  /** In-Reply-To and References ids. */
  references: string[];
}

/**
 * What a repeated scan of one folder already knows. A mail never changes under
 * its UID, so the next scan reads only what arrived since.
 */
export interface DatedMailMemory {
  /** The server numbers the folder anew under another value. */
  uidValidity: number | null;
  headers: Map<number, MailHeaderInfo>;
  /** UIDs the caller is through with: nothing in them can change its answer. */
  settled: Set<number>;
}

/** Max message size for batching bodies during dated scans. */
const DATED_MAIL_MAX_BYTES = 1_000_000;
const DATED_HEADER_FIELDS =
  "HEADER.FIELDS (FROM TO CC SUBJECT DATE MESSAGE-ID IN-REPLY-TO REFERENCES)";
const DATED_FETCH_BATCH = 50;

function addressesOf(
  value: { value: { address?: string | undefined }[] }[],
): string[] {
  return value
    .flatMap((entry) => entry.value)
    .map((entry) => entry.address?.trim().toLowerCase() ?? "")
    .filter((address) => address !== "");
}

/** Header fields of a raw mail (or of its header block alone). */
export async function parseMailHeaderInfo(
  uid: number,
  raw: Buffer,
  receivedAt: Date,
): Promise<MailHeaderInfo> {
  const parsed = await parseMail(raw, {
    skipTextToHtml: true,
    skipHtmlToText: true,
    keepCidLinks: true,
    skipImageLinks: true,
  });
  return parsedMailHeaderInfo(uid, parsed, receivedAt);
}

export function parsedMailHeaderInfo(
  uid: number,
  parsed: ParsedMail,
  receivedAt: Date,
): MailHeaderInfo {
  const from = parsed.from ? [parsed.from] : [];
  const recipients = [parsed.to ?? [], parsed.cc ?? []].flat();
  return {
    uid,
    messageId: parsed.messageId?.trim() ?? "",
    fromAddresses: addressesOf(from),
    fromName: parsed.from?.value[0]?.name?.trim() || null,
    recipientAddresses: addressesOf(recipients),
    subject: parsed.subject ?? "",
    date: parsed.date ?? receivedAt,
    references: mailReferences(parsed)
      .map((id) => id.trim())
      .filter((id) => id !== ""),
  };
}

/** Addresses per IMAP SEARCH (each one nests an OR level). */
const DATED_ADDRESS_CHUNK = 20;

function anyOf(criteria: SearchCriterion[]): SearchCriterion {
  const [first, ...rest] = criteria;
  if (!first) {
    return "ALL";
  }
  return rest.length === 0 ? first : ["OR", first, anyOf(rest)];
}

/**
 * Reads the INBOX or the Sent folder of a mailbox from `since` on, without
 * changing any flag (the folder is opened read-only). The server search
 * keeps only mails to (To/Cc, `match: "recipient"`) or from (`match:
 * "sender"`) one of `addresses`; of those only the headers are read first.
 * `pick` returns the UIDs whose full raw mail is wanted, and `visit` gets
 * them oldest first. Large mails are fetched individually. With `memory`,
 * headers read by an earlier scan are not read again. Returns the folder
 * path and how many mails the search found.
 */
export function visitMailSince(
  config: SystemMailboxConfig["imap"],
  options: {
    folder: DatedMailFolder;
    since: Date;
    match: "recipient" | "sender" | "all";
    addresses: readonly string[];
    before?: Date;
    memory?: DatedMailMemory;
  },
  pick: (headers: MailHeaderInfo[]) => Promise<number[]>,
  visit: (header: MailHeaderInfo, raw: Buffer) => Promise<void>,
): Promise<{ folder: string; listed: number }> {
  let phase: InboxPhase = "connect";
  return withImap(
    config,
    async (imap) => {
      phase = "open";
      const folder =
        options.folder === "sent"
          ? await getSpecialUseFolder(imap, "Sent")
          : "INBOX";
      const box = await new Promise<Imap.Box>((resolve, reject) => {
        imap.openBox(folder, true, (err, opened) =>
          err ? reject(err) : resolve(opened),
        );
      });
      const { memory } = options;
      if (memory && memory.uidValidity !== box.uidvalidity) {
        memory.uidValidity = box.uidvalidity;
        memory.headers.clear();
        memory.settled.clear();
      }
      phase = "search";
      const found = new Set<number>();
      const addressCriteria: SearchCriterion[] = [];
      if (options.match === "all") {
        addressCriteria.push("ALL");
      } else {
        for (
          let offset = 0;
          offset < options.addresses.length;
          offset += DATED_ADDRESS_CHUNK
        ) {
          const chunk = options.addresses.slice(
            offset,
            offset + DATED_ADDRESS_CHUNK,
          );
          addressCriteria.push(
            anyOf(
              chunk.map((address): SearchCriterion =>
                options.match === "sender"
                  ? ["FROM", address]
                  : ["OR", ["TO", address], ["CC", address]],
              ),
            ),
          );
        }
      }
      const dates: SearchCriterion[] = [["SINCE", options.since]];
      if (options.before) {
        dates.push(["BEFORE", options.before]);
      }
      for (const addressCriterion of addressCriteria) {
        for (const uid of await searchUids(imap, [
          ...dates,
          addressCriterion,
        ])) {
          found.add(uid);
        }
      }
      const uids = [...found].toSorted((a, b) => a - b);
      const byUid = memory?.headers ?? new Map<number, MailHeaderInfo>();
      if (memory) {
        // Mails that left the folder or the time range.
        for (const uid of [...byUid.keys(), ...memory.settled]) {
          if (!found.has(uid)) {
            byUid.delete(uid);
            memory.settled.delete(uid);
          }
        }
      }
      const unread = uids.filter((uid) => !byUid.has(uid));
      for (
        let offset = 0;
        offset < unread.length;
        offset += DATED_FETCH_BATCH
      ) {
        phase = "fetch";
        const batch = await fetchRaw(
          imap,
          unread.slice(offset, offset + DATED_FETCH_BATCH),
          DATED_HEADER_FIELDS,
        );
        phase = "parse";
        const parsed = await parseInTurns(batch, (item) =>
          parseMailHeaderInfo(item.uid, item.raw, item.receivedAt),
        );
        for (const header of parsed) {
          byUid.set(header.uid, header);
        }
      }
      const headers = uids.flatMap((uid) => byUid.get(uid) ?? []);
      const wanted = new Set(await pick(headers));
      const fetchUids = uids.filter((uid) => wanted.has(uid));
      phase = "search";
      const small = new Set<number>();
      for (
        let offset = 0;
        offset < fetchUids.length;
        offset += DATED_FETCH_BATCH
      ) {
        for (const uid of await searchUids(imap, [
          ["UID", ...fetchUids.slice(offset, offset + DATED_FETCH_BATCH)],
          ["SMALLER", DATED_MAIL_MAX_BYTES],
        ])) {
          small.add(uid);
        }
      }
      for (let offset = 0; offset < fetchUids.length;) {
        const batchUids = fetchUids.slice(offset, offset + 10);
        const firstLarge = batchUids.findIndex((uid) => !small.has(uid));
        const count =
          firstLarge === -1 ? batchUids.length : Math.max(firstLarge, 1);
        phase = "fetch";
        const batch = await fetchRaw(imap, batchUids.slice(0, count));
        offset += count;
        phase = "parse";
        for (const message of batch.toSorted((a, b) => a.uid - b.uid)) {
          const header = byUid.get(message.uid);
          if (header) {
            await visit(header, message.raw);
          }
        }
      }
      return { folder, listed: uids.length };
    },
    true,
  ).catch((error: Error) =>
    Promise.reject(new InboxOperationError(phase, error)),
  );
}
