import { EventEmitter } from "node:events";

import { afterEach, expect, it, mock } from "bun:test";

import type { SystemMailboxConfig } from "./config";
import type { DatedMailMemory } from "./imap-ops";

interface Folder {
  attribs: string[];
  delimiter: string;
  children: Record<string, Folder>;
}

const writes: { uids: number[]; flags: string }[] = [];
const searches: (string | (string | number)[])[][] = [];
const fetches: number[][] = [];
const appends: { raw: Buffer; mailbox: string; flags: string[] }[] = [];
const connection = {
  host: "mail.example.test",
  port: 993,
  secure: true,
  username: "sender@example.test",
  password: "fixture-password",
};
let uidValidity = 7;
let expectedFolder = "INBOX";
let expectedReadOnly: boolean | undefined;
let fetchedFlags: string[] = [];
let openError: Error | null = null;
let appendError: Error | null = null;
let folders: Record<string, Folder> = {};
let fetchedRaw: Map<number, Buffer> = new Map();
let searchUidsOverride: number[] | null = null;

class FixtureImap extends EventEmitter {
  connect(): void {
    this.emit("ready");
  }

  end(): void {
    this.emit("close");
  }

  openBox(
    name: string,
    readOnly: boolean,
    done: (
      error: Error | null,
      box: { uidvalidity: number; persistentUIDs: boolean },
    ) => void,
  ): void {
    expect(name).toBe(expectedFolder);
    expect(readOnly).toBe(expectedReadOnly ?? (openError !== null || fetchedRaw.size > 0));
    done(openError, { uidvalidity: uidValidity, persistentUIDs: true });
  }

  fetch(uids: number[]): EventEmitter {
    fetches.push(uids);
    const emitter = new EventEmitter();
    queueMicrotask(() => {
      for (const uid of uids) {
        const raw = fetchedRaw.get(uid);
        if (!raw) {
          continue;
        }
        const msg = new EventEmitter();
        emitter.emit("message", msg);
        const body = new EventEmitter();
        msg.emit("body", body);
        body.emit("data", raw);
        msg.emit("attributes", {
          uid,
          flags: fetchedFlags,
          date: new Date("2026-12-14T10:29:00.000Z"),
        });
        msg.emit("end");
      }
      emitter.emit("end");
    });
    return emitter;
  }

  search(
    criteria: (string | (string | number)[])[],
    done: (error: null, uids: number[]) => void,
  ): void {
    searches.push(criteria);
    if (searchUidsOverride !== null) {
      const uidFilter = criteria.find(
        (entry): entry is (string | number)[] =>
          Array.isArray(entry) && entry[0] === "UID",
      );
      if (uidFilter) {
        const isFrom = criteria.some(
          (entry) => Array.isArray(entry) && entry[0] === "FROM",
        );
        if (isFrom) {
          done(null, []);
          return;
        }
        const requested = uidFilter
          .slice(1)
          .filter((item): item is number => typeof item === "number");
        const allowed = new Set(searchUidsOverride);
        done(
          null,
          requested.filter((uid) => allowed.has(uid)),
        );
        return;
      }
      done(null, [...searchUidsOverride]);
      return;
    }
    done(null, criteria.includes("SEEN") ? [42] : [42, 43]);
  }

  addFlags(uids: number[], flags: string, done: (error: null) => void): void {
    writes.push({ uids, flags });
    done(null);
  }

  getBoxes(done: (error: null, boxes: Record<string, Folder>) => void): void {
    done(null, folders);
  }

  append(
    raw: Buffer,
    options: { mailbox: string; flags: string[] },
    done: (error: Error | null) => void,
  ): void {
    appends.push({ raw, ...options });
    done(appendError);
  }
}

mock.module("@/messenger/providers/email/imap-client/safe-imap", () => ({
  createImap: (
    config: { tlsOptions?: { rejectUnauthorized?: boolean } } & Partial<
      SystemMailboxConfig["imap"]
    >,
  ): FixtureImap => {
    expect(config.tlsOptions?.rejectUnauthorized).toBe(true);
    return new FixtureImap();
  },
}));

afterEach(() => {
  writes.length = 0;
  searches.length = 0;
  appends.length = 0;
  uidValidity = 7;
  expectedFolder = "INBOX";
  expectedReadOnly = undefined;
  fetchedFlags = [];
  openError = null;
  appendError = null;
  searchUidsOverride = null;
  folders = {};
  fetchedRaw = new Map();
});

it("appends the original message with Seen to the selectable special-use Sent path", async () => {
  const { appendToSent } = await import("./imap-ops");
  folders = {
    Mail: {
      attribs: ["\\Noselect", "\\Sent"],
      delimiter: "/",
      children: {
        Envoyés: {
          attribs: ["\\HasNoChildren", "\\sEnT"],
          delimiter: "/",
          children: {},
        },
      },
    },
  };
  const raw = Buffer.from("Subject: Fixture\r\n\r\nSent copy");
  expect(await appendToSent(connection, raw)).toBe("Mail/Envoyés");
  expect(appends).toEqual([{ raw, mailbox: "Mail/Envoyés", flags: ["\\Seen"] }]);
});

it("appends an editable reply to the selectable special-use Drafts path", async () => {
  const { appendToDrafts } = await import("./imap-ops");
  folders = {
    Mail: {
      attribs: ["\\Noselect"],
      delimiter: "/",
      children: {
        Brouillons: {
          attribs: ["\\Drafts"],
          delimiter: "/",
          children: {},
        },
      },
    },
  };
  const raw = Buffer.from(
    "Subject: Re: Fixture\r\nIn-Reply-To: <parent@example.com>\r\n\r\nDraft reply",
  );
  expect(await appendToDrafts(connection, raw)).toBe("Mail/Brouillons");
  expect(appends).toEqual([{ raw, mailbox: "Mail/Brouillons", flags: ["\\Draft"] }]);
  expect(writes).toEqual([]);
});

it("reports the server APPEND rejection and redacts mailbox credentials", async () => {
  const { appendToSent, describeSentFailure } = await import("./imap-ops");
  const raw = Buffer.from("Subject: Fixture\r\n\r\nSent copy");
  appendError = Object.assign(
    new Error(
      `Mailbox missing for ${connection.username}: ${connection.password}`,
    ),
    { type: "NO", textCode: "TRYCREATE" },
  );
  const detail = await appendToSent(connection, raw).catch((error: Error) =>
    describeSentFailure(connection, error),
  );
  expect(appends).toEqual([{ raw, mailbox: "Sent", flags: ["\\Seen"] }]);
  expect(detail).toMatchObject({
    phase: "append",
    responseText: "Mailbox missing for [redacted]: [redacted]",
    status: "NO",
    responseCode: "TRYCREATE",
  });
});

it("stores Seen by exact UID list and confirms which messages still exist", async () => {
  const { markInboxSeen } = await import("./imap-ops");
  expect(await markInboxSeen(connection, 7, [42, 44, 43])).toEqual([42]);
  expect(searches).toEqual([[["UID", 42, 44, 43]], [["UID", 42, 43], "SEEN"]]);
  expect(writes).toEqual([{ uids: [42, 43], flags: "\\Seen" }]);
});

it("marks any number of IDs in chunks over one connection", async () => {
  const { markInboxSeen, MARK_SEEN_CHUNK } = await import("./imap-ops");
  const uids = Array.from({ length: 200 }, (_, index) => index + 1);
  // The fixture server holds 42 and 43 and reports 42 as Seen.
  expect(await markInboxSeen(connection, 7, uids)).toEqual([42]);
  const uidSearches = searches.filter((criteria) => !criteria.includes("SEEN"));
  expect(uidSearches).toHaveLength(Math.ceil(200 / MARK_SEEN_CHUNK));
  for (const criteria of uidSearches) {
    const [set] = criteria;
    expect(Array.isArray(set) && set.length - 1).toBeLessThanOrEqual(MARK_SEEN_CHUNK);
  }
  expect(writes).toEqual([{ uids: [42, 43], flags: "\\Seen" }]);
});

it("rejects a stale UIDVALIDITY before searching or mutating", async () => {
  const { markInboxSeen } = await import("./imap-ops");
  uidValidity = 8;
  expect(await markInboxSeen(connection, 7, [42, 44])).toBeNull();
  expect(searches).toEqual([]);
  expect(writes).toEqual([]);
});

it("reports where a single-message read failed without exposing server text", async () => {
  const { describeInboxFailure, readInboxMessage } = await import("./imap-ops");
  openError = Object.assign(
    new Error("Mailbox server returned fixture-password"),
    {
      type: "NO",
      textCode: "UNAVAILABLE",
    },
  );
  const result = await readInboxMessage(connection, 42).catch((error: Error) =>
    describeInboxFailure(connection, error),
  );
  expect(result).toEqual({
    phase: "open",
    kind: "imap-error",
    source: null,
    status: "NO",
    responseCode: "UNAVAILABLE",
    socketCodes: [],
  });
});

it("extracts consistent attachment metadata and decoded bytes across mail-read and attachment fetch", async () => {
  const { readInboxMessage, readInboxMessageAttachments } = await import(
    "./imap-ops"
  );
  const pdfBytes = Buffer.from("%PDF-1.4\n%fixture-invoice\n%%EOF\n", "latin1");
  const pngBytes = Buffer.from("89504e470d0a1a0a0000000d", "hex");
  const boundary = "----=_Part_Test_12345";
  const raw = Buffer.from(
    [
      'From: "Vendor Billing" <billing@vendor.test>',
      "To: ops@example.test",
      "Subject: Invoice INV-2026-99",
      "Message-ID: <inv-99@vendor.test>",
      "Date: Mon, 14 Dec 2026 10:29:00 +0000",
      "MIME-Version: 1.0",
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      'Content-Type: text/plain; charset="utf-8"',
      "",
      "Please find attached your invoice.",
      `--${boundary}`,
      'Content-Type: application/pdf; name="invoice-99.pdf"',
      'Content-Disposition: attachment; filename="invoice-99.pdf"',
      "Content-Transfer-Encoding: base64",
      "",
      pdfBytes.toString("base64"),
      `--${boundary}`,
      'Content-Type: image/png; name="receipt.png"',
      'Content-Disposition: inline; filename="receipt.png"',
      "Content-Transfer-Encoding: base64",
      "",
      pngBytes.toString("base64"),
      `--${boundary}--`,
      "",
    ].join("\r\n"),
    "utf8",
  );
  uidValidity = 1794085779;
  fetchedRaw = new Map([[5420, raw]]);

  const full = await readInboxMessage(connection, 5420);
  expect(full).not.toBeNull();
  expect(full?.uidValidity).toBe(1794085779);
  expect(full?.attachments).toEqual([
    {
      partId: "2",
      filename: "invoice-99.pdf",
      mimeType: "application/pdf",
      size: pdfBytes.length,
    },
    {
      partId: "3",
      filename: "receipt.png",
      mimeType: "image/png",
      size: pngBytes.length,
    },
  ]);

  const withBytes = await readInboxMessageAttachments(connection, 5420);
  expect(withBytes?.uidValidity).toBe(1794085779);
  expect(
    withBytes?.attachments.map(({ partId, filename, mimeType, size }) => ({
      partId,
      filename,
      mimeType,
      size,
    })),
  ).toEqual(full?.attachments);
  expect(withBytes?.attachments[0]?.content.equals(pdfBytes)).toBe(true);
  expect(withBytes?.attachments[1]?.content.equals(pngBytes)).toBe(true);
});

it("shows the original sender and reads the original reply headers in both forward formats", async () => {
  const { readFile } = await import("node:fs/promises");
  const { listInbox, readInboxMessage } = await import("./imap-ops");
  const [inline, attached] = await Promise.all([
    readFile(new URL("./fixtures/forward-inline.eml", import.meta.url)),
    readFile(new URL("./fixtures/forward-attached.eml", import.meta.url)),
  ]);
  fetchedRaw = new Map([[42, inline], [43, attached]]);
  const forwarder = "support@example.com";
  const inbox = await listInbox(connection, { limit: 2, unreadOnly: false, forwarder });
  expect(inbox.messages.map(({ forwardedFrom }) => forwardedFrom)).toEqual([
    "customer@example.com", "customer@example.com",
  ]);
  expect(await readInboxMessage(connection, 42, forwarder)).toMatchObject({
    forwarded: {
      messageId: "<original-inline@example.com>",
      references: ["<earlier@example.com>"],
      subject: "Account question",
    },
    bodyText: expect.stringContaining("Can you help me with my account?"),
  });
  expect(await readInboxMessage(connection, 43, forwarder)).toMatchObject({
    forwarded: {
      messageId: "<original-attached@example.com>",
      references: expect.arrayContaining(["<earlier@example.com>", "<original-inline@example.com>"]),
      subject: "Correction",
    },
    bodyText: expect.stringContaining("I meant the other account."),
  });
});

it("honours limit up to 200 when more than 50 unread messages exist", async () => {
  const { listInbox } = await import("./imap-ops");
  const { MAX_INBOX_LIMIT } = await import("./repository");
  expect(MAX_INBOX_LIMIT).toBe(200);

  const count = 75;
  const uids: number[] = [];
  const rawMap = new Map<number, Buffer>();
  for (let i = 1; i <= count; i++) {
    const uid = 1000 + i;
    uids.push(uid);
    rawMap.set(
      uid,
      Buffer.from(
        `From: user${i}@example.test\r\nTo: support@example.test\r\nSubject: Ticket #${i}\r\nDate: Sun, 20 Dec 2026 04:00:00 +0000\r\n\r\nBody ${i}\r\n`,
      ),
    );
  }
  searchUidsOverride = uids;
  fetchedRaw = rawMap;

  const inbox = await listInbox(connection, {
    limit: Math.min(200, MAX_INBOX_LIMIT),
    unreadOnly: true,
  });
  expect(inbox.unreadCount).toBe(75);
  expect(inbox.matchingCount).toBe(75);
  expect(inbox.messages).toHaveLength(75);
  expect(inbox.messages[0]?.uid).toBe(1075);
  expect(inbox.messages.at(-1)?.uid).toBe(1001);
  // 75 UIDs must be chunked into 2 SMALLER searches (50 + 25), not 1 giant command.
  const smallerSearches = searches.filter((c) =>
    c.some((item) => Array.isArray(item) && item[0] === "SMALLER"),
  );
  expect(smallerSearches).toHaveLength(2);

  const first = await listInbox(connection, { limit: 50, unreadOnly: true });
  expect(first.nextBeforeUid).toBe(1026);
  // Marking an item from the first page read does not shift the second page.
  searchUidsOverride = uids.filter((uid) => uid !== 1075);
  const second = await listInbox(connection, {
    limit: 50,
    unreadOnly: true,
    beforeUid: first.nextBeforeUid,
  });
  expect(second.messages.map(({ uid }) => uid)).toEqual(
    uids.slice(0, 25).reverse(),
  );
  expect(second.matchingCount).toBe(74);
  expect(second.nextBeforeUid).toBeUndefined();
  expect(writes).toEqual([]);
});

it("filters the inbox by Message-ID before applying the mailbox limit", async () => {
  const { listInbox } = await import("./imap-ops");
  const messageId = "<api-review-fixture@example.test>";
  fetchedRaw.set(42, Buffer.from(
    `From: Ops <ops@example.test>\r\nMessage-ID: ${messageId}\r\nSubject: API review\r\n\r\nFixture`,
  ));
  searchUidsOverride = [42];

  const inbox = await listInbox(connection, { limit: 1, unreadOnly: false, messageId });

  expect(searches).toContainEqual(["ALL", ["HEADER", "MESSAGE-ID", messageId]]);
  expect(inbox.messages.map(({ uid }) => uid)).toEqual([42]);
  expect(writes).toEqual([]);
});


it("finds old Sent replies by direct parent and ignores references to ancestors", async () => {
  const { findSentReply } = await import("./imap-ops");
  const parent = "<inbound@example.test>";
  expectedFolder = "Sent";
  folders = { Sent: { attribs: ["\\Sent"], delimiter: "/", children: {} } };
  searchUidsOverride = [42, 43];
  fetchedRaw.set(42, Buffer.from(`Subject: Descendant\r\nIn-Reply-To: <child@example.test>\r\nReferences: ${parent} <child@example.test>\r\n\r\n`));
  expect(await findSentReply(connection, parent)).toBeNull();
  fetchedRaw.set(43, Buffer.from(`Subject: Earlier reply\r\nReferences: <root@example.test> ${parent}\r\n\r\n`));
  expect(await findSentReply(connection, parent)).toEqual({
    subject: "Earlier reply",
    date: new Date("2026-12-14T10:29:00.000Z"),
  });
});

it("marks the exact inbound mail and the valid forwarding UID Answered and exposes the flag", async () => {
  const { markInboxAnswered, readInboxMessage, listInbox } = await import("./imap-ops");
  const parent = "<inbound@example.test>";
  fetchedRaw.set(42, Buffer.from(`Message-ID: ${parent}\r\nSubject: Inbound\r\n\r\nBody`));
  fetchedRaw.set(43, Buffer.from("Message-ID: <another@example.test>\r\n\r\n"));
  searchUidsOverride = [42, 43];
  expectedReadOnly = false;
  await markInboxAnswered(connection, parent, { uid: 44, uidValidity: 7 });
  expect(writes).toEqual([{ uids: [42, 44], flags: "\\Answered" }]);
  expectedReadOnly = true;
  fetchedFlags = ["\\Answered"];
  expect(await readInboxMessage(connection, 42)).toMatchObject({ answered: true, unread: true });
  const inbox = await listInbox(connection, { limit: 2, unreadOnly: false });
  expect(inbox.messages.find((message) => message.uid === 42)?.answered).toBe(true);
});

it("reads a message with only From and marks its current inbox UID Answered", async () => {
  const { markInboxAnswered, readInboxMessage } = await import("./imap-ops");
  fetchedRaw.set(42, Buffer.from("From: Sender <reply@example.net>\r\n\r\n"));
  expectedReadOnly = true;
  expect(await readInboxMessage(connection, 42)).toMatchObject({
    messageId: "",
    replyAddress: "reply@example.net",
  });
  expect(writes).toEqual([]);

  expectedReadOnly = false;
  await markInboxAnswered(connection, undefined, { uid: 42, uidValidity: 8 });
  expect(writes).toEqual([]);
  await markInboxAnswered(connection, undefined, { uid: 42, uidValidity: 7 });
  expect(searches).toEqual([]);
  expect(writes).toEqual([{ uids: [42], flags: "\\Answered" }]);
});

it("reads each mail of a repeated dated scan once", async () => {
  const { visitMailSince } = await import("./imap-ops");
  const raw = Buffer.from("From: a@example.test\r\nMessage-ID: <m@example.test>\r\n\r\nHi");
  expectedReadOnly = true;
  fetchedRaw = new Map([1, 2, 3].map((uid) => [uid, raw]));
  searchUidsOverride = [1, 2];
  const memory: DatedMailMemory = {
    uidValidity: null,
    headers: new Map(),
    settled: new Set(),
  };
  const scan = async (wanted: number[]): Promise<{ listed: number[]; read: number[][] }> => {
    fetches.length = 0;
    let listed: number[] = [];
    await visitMailSince(
      connection,
      { folder: "inbox", since: new Date("2026-12-14"), match: "all", addresses: [], memory },
      async (headers) => {
        listed = headers.map(({ uid }) => uid);
        return wanted;
      },
      async ({ uid }) => {
        memory.settled.add(uid);
      },
    );
    return { listed, read: [...fetches] };
  };

  // Headers of both, then the body of the one that was asked for.
  expect(await scan([1])).toEqual({ listed: [1, 2], read: [[1, 2], [1]] });
  // Mail 1 left the folder, 3 arrived.
  searchUidsOverride = [2, 3];
  expect(await scan([])).toEqual({ listed: [2, 3], read: [[3]] });
  expect([...memory.headers.keys()]).toEqual([2, 3]);
  expect(memory.settled.size).toBe(0);
  // The server numbered the folder anew: nothing known is valid.
  uidValidity = 8;
  expect(await scan([])).toEqual({ listed: [2, 3], read: [[2, 3]] });
});
