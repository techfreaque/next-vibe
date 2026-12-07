import { EventEmitter } from "node:events";

import { afterEach, expect, it, mock } from "bun:test";

import type { SystemMailboxConfig } from "./config";

interface Folder {
  attribs: string[];
  delimiter: string;
  children: Record<string, Folder>;
}

const writes: { uids: number[]; flags: string }[] = [];
const searches: (string | (string | number)[])[][] = [];
const appends: { raw: Buffer; mailbox: string; flags: string[] }[] = [];
const connection = {
  host: "mail.example.test",
  port: 993,
  secure: true,
  username: "sender@example.test",
  password: "fixture-password",
};
let uidValidity = 7;
let openError: Error | null = null;
let appendError: Error | null = null;
let folders: Record<string, Folder> = {};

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
    expect(name).toBe("INBOX");
    expect(readOnly).toBe(openError !== null);
    done(openError, { uidvalidity: uidValidity, persistentUIDs: true });
  }

  search(
    criteria: (string | (string | number)[])[],
    done: (error: null, uids: number[]) => void,
  ): void {
    searches.push(criteria);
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
  openError = null;
  appendError = null;
  folders = {};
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
