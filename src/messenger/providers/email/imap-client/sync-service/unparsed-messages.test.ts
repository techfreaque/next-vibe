import { EventEmitter } from "node:events";

import { afterAll, afterEach, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { messengerAccounts } from "@/messenger/accounts/db";
import { MessageChannel, MessengerProvider } from "@/messenger/accounts/enum";
import * as chunkedBuffer from "@/messenger/mail-parser/chunked-buffer";
import { closeMailParserWorker, parseMail } from "@/messenger/mail-parser/parse-mail";
import { emails, messengerFolders } from "@/messenger/messages/db";
import { MessageType, SpecialFolderType } from "@/messenger/messages/enum";

import { toImapShape } from "../db";

class FixtureImap extends EventEmitter {
  connect(): void {
    this.emit("ready");
  }

  end(): void {
    this.emit("close");
  }

  openBox(path: string, readOnly: boolean, done: (error: null) => void): void {
    expect(path).toBe("Trash");
    expect(readOnly).toBe(true);
    done(null);
  }

  search(
    criteria: (string | (string | Date)[])[],
    done: (error: null, uids: number[]) => void,
  ): void {
    expect(criteria).toEqual(["ALL"]);
    done(null, [1, 2]);
  }

  fetch(uids: number[]): EventEmitter {
    const emitter = new EventEmitter();
    void (async (): Promise<void> => {
      for (const uid of uids) {
        // Parses run in order: once the previous mail is queued, a later
        // parse finishing means that mail is done.
        await new Promise<void>((resolve) => {
          setImmediate(resolve);
        });
        await parseMail("Subject: Barrier\r\n\r\nBody");
        const msg = new EventEmitter();
        emitter.emit("message", msg);
        const body = new EventEmitter();
        msg.emit("body", body);
        body.emit(
          "data",
          Buffer.from(
            `Message-ID: <${uid}@example.test>\r\nSubject: New ${uid}\r\n\r\nBody`,
          ),
        );
        msg.emit("attributes", { uid, flags: [], size: 64, struct: [] });
        msg.emit("end");
      }
      emitter.emit("end");
    })();
    return emitter;
  }
}

mock.module("@/messenger/providers/email/imap-client/safe-imap", () => ({
  createImap: (): FixtureImap => new FixtureImap(),
}));

let accountId: string | undefined;

afterEach(async () => {
  if (accountId) {
    await db.delete(emails).where(eq(emails.accountId, accountId));
    await db
      .delete(messengerAccounts)
      .where(eq(messengerAccounts.id, accountId));
    accountId = undefined;
  }
});

afterAll(async () => {
  await closeMailParserWorker();
});

it("reports mails lost to a parser crash and never expunges them", async () => {
  const { ImapSyncRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const [account] = await db
    .insert(messengerAccounts)
    .values({
      name: `unparsed-${crypto.randomUUID()}`,
      channel: MessageChannel.EMAIL,
      provider: MessengerProvider.SMTP,
    })
    .returning();
  accountId = account.id;
  const [folder] = await db
    .insert(messengerFolders)
    .values({
      name: "Trash",
      path: "Trash",
      specialUseType: SpecialFolderType.TRASH,
      accountId: account.id,
    })
    .returning();
  // 1 and 2 are still on the server, 3 was expunged there.
  await db.insert(emails).values(
    [1, 2, 3].map((uid) => ({
      type: MessageType.USER_COMMUNICATION,
      subject: `Old ${uid}`,
      recipientEmail: "to@example.test",
      senderEmail: "from@example.test",
      uid,
      accountId: account.id,
      folderId: folder.id,
    })),
  );
  const stored = async (): Promise<{ uid: number | null; subject: string }[]> =>
    db
      .select({ uid: emails.uid, subject: emails.subject })
      .from(emails)
      .where(eq(emails.accountId, account.id))
      .orderBy(emails.uid);
  const sync = async (): ReturnType<
    typeof ImapSyncRepository.syncFolderMessages
  > =>
    ImapSyncRepository.syncFolderMessages(
      toImapShape(account),
      folder,
      logger,
      defaultLocale,
    );

  // Stop the real worker after the second parse is active and before its
  // body can be posted. A small message can otherwise finish before teardown.
  const copy = chunkedBuffer.ownBufferChunked;
  const transfer = spyOn(chunkedBuffer, "ownBufferChunked").mockImplementation(
    async (bytes, sliceBytes) => {
      if (Buffer.from(bytes).includes("Message-ID: <2@example.test>")) {
        await closeMailParserWorker();
      }
      return copy(bytes, sliceBytes);
    },
  );
  const crashed = await sync().finally(() => transfer.mockRestore());
  expect(crashed.success).toBe(true);
  if (crashed.success) {
    expect(crashed.data.result.success).toBe(false);
    expect(crashed.data.result.results.errors).toHaveLength(1);
    expect(crashed.data.result.results.messagesDeleted).toBe(1);
  }
  expect(await stored()).toEqual([
    { uid: 1, subject: "New 1" },
    { uid: 2, subject: "Old 2" },
  ]);

  const recovered = await sync();
  expect(recovered.success && recovered.data.result.success).toBe(true);
  expect(await stored()).toEqual([
    { uid: 1, subject: "New 1" },
    { uid: 2, subject: "New 2" },
  ]);
});
