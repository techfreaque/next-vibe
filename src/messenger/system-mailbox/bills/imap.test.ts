import { EventEmitter } from "node:events";

import { expect, mock, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

const writeFlag = mock(
  (_uid: number, _flag: string, done: (error?: Error) => void) => {
    done(flagError);
  },
);
let flagError: Error | undefined;
let newKeywords = true;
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
            permFlags: string[];
            readOnly: boolean;
          },
        ) => void,
      ) =>
        opened(null, {
          name,
          persistentUIDs: true,
          uidvalidity: 11,
          newKeywords,
          permFlags: [],
          readOnly: requestedReadOnly || readOnly,
        }),
      search: (
        _criteria: string[][],
        found: (error: null, uids: number[]) => void,
      ) => found(null, [42]),
      addFlags: writeFlag,
      end: () => undefined,
    });
  },
}));

test("bill mailbox logs bounded flag errors and keeps deliberate skips quiet", async () => {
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
  newKeywords = true;
  readOnly = true;
  expect(await markProcessed()).toBe(false);
  readOnly = false;
  expect(writeFlag).toHaveBeenCalledTimes(1);
  expect(error).not.toHaveBeenCalled();

  flagError = Object.assign(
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
