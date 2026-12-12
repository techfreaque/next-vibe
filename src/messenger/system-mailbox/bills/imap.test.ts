import { EventEmitter } from "node:events";

import { expect, mock, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

const writeKeyword = mock(
  (_uid: number, _keyword: string, done: (error?: Error) => void) => {
    done(keywordError);
  },
);
const writeFlag = mock(
  (_uid: number, _flag: string, done: (error?: Error) => void) =>
    done(new Error("a system flag cannot store this keyword")),
);
const search = mock(
  (_criteria: string[][], found: (error: null, uids: number[]) => void) =>
    found(null, [42]),
);
let keywordError: Error | undefined;
let newKeywords = true;
let keywords: string[] = [];
let readOnly = false;

mock.module("@/messenger/providers/email/imap-client/safe-imap", () => ({
  createImap: () => {
    const imap = new EventEmitter();
    return Object.assign(imap, {
      connect: () => imap.emit("ready"),
      openBox: (
        name: string,
        requestedReadOnly: boolean,
        opened: (
          error: null,
          box: {
            name: string;
            persistentUIDs: boolean;
            uidvalidity: number;
            newKeywords: boolean;
            keywords: string[];
            readOnly: boolean;
          },
        ) => void,
      ) =>
        opened(null, {
          name,
          persistentUIDs: true,
          uidvalidity: 11,
          newKeywords,
          keywords,
          readOnly: requestedReadOnly || readOnly,
        }),
      search,
      addFlags: writeFlag,
      addKeywords: writeKeyword,
      end: () => undefined,
    });
  },
}));

test("bill mailbox writes the processed keyword and logs bounded IMAP errors", async () => {
  const { openBillMailbox } = await import("./imap");
  const error = mock<EndpointLogger["error"]>();
  const logger: EndpointLogger = {
    error,
    info: mock(),
    warn: mock(),
    debug: mock(),
    vibe: mock(),
    isDebugEnabled: false,
  };
  const markProcessed = async (dryRun = false) => {
    const mailbox = await openBillMailbox(
      {
        host: "mail.example.com",
        port: 993,
        username: "fixture",
        password: "fixture",
        secure: true,
      },
      "INBOX",
      ["vendor@example.com"],
      10,
      dryRun,
    );
    if ("failure" in mailbox) {
      return expect.unreachable("fixture must open");
    }
    try {
      return await mailbox.markProcessed(42, logger);
    } finally {
      mailbox.close();
    }
  };
  expect(await markProcessed()).toBe(true);
  expect(await markProcessed(true)).toBe(false);
  newKeywords = false;
  expect(await markProcessed()).toBe(false);
  expect(search.mock.lastCall?.[0]).toEqual([["FROM", "vendor@example.com"]]);
  // Servers may advertise the existing keyword without permitting new ones.
  keywords = ["$vibebillprocessed"];
  expect(await markProcessed()).toBe(true);
  expect(search.mock.lastCall?.[0]).toEqual([
    ["FROM", "vendor@example.com"],
    ["UNKEYWORD", "$VibeBillProcessed"],
  ]);
  newKeywords = true;
  readOnly = true;
  expect(await markProcessed()).toBe(false);
  readOnly = false;
  expect(writeFlag).not.toHaveBeenCalled();
  expect(writeKeyword).toHaveBeenCalledTimes(2);
  expect(writeKeyword).toHaveBeenCalledWith(
    42,
    "$VibeBillProcessed",
    expect.any(Function),
  );
  expect(error).not.toHaveBeenCalled();

  keywordError = Object.assign(
    new Error("fixture mailbox response with message details"),
    { type: "no" },
  );
  expect(await markProcessed()).toBe(false);
  expect(error.mock.calls).toEqual([
    [
      "Bill mailbox processed flag write failed",
      { protocol: "imap", reply: "no" },
    ],
  ]);
});
