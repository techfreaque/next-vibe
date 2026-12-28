/**
 * Files in old message rows move to the chat storage: the same people can open
 * them, nothing is lost when the message changes meanwhile, and deleting a
 * message or a chat deletes the moved file. A row takes no new file bytes.
 * Runs against the dev DB and storage.
 */

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { eq, type SQL, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatMessages, chatThreads, type MessageMetadata } from "../../db";
import { ChatMessageRole } from "../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedGuestPublicChatConsent,
  seedPublicChatConsent,
  seedThread,
  TINY_PNG,
} from "../../testing/e2e-seed";
import threadByIdEndpoints from "../../threads/[threadId]/definition";
import messagesEndpoints from "../../threads/[threadId]/messages/definition";
import messageByIdEndpoints from "../../threads/[threadId]/messages/[messageId]/definition";
import { ChatFileRepository } from "../../threads/files/[threadId]/[filename]/repository";
import { classifyGuestMedia } from "../guest-media-cleanup/selection";
import { getStorageAdapter } from "../index";
import { storagePurgeJobs } from "../storage-purge/db";
import { enqueueStoragePurge } from "../storage-purge/enqueue";
import { StoragePurgeRepository } from "../storage-purge/repository";
import { parseStorageFileRef } from "../storage-url";
import { parseStorageUrl } from "../url-utils";
import type { MoveInlineAttachmentOutput } from "./definition";
import * as pause from "./pause";
import { moveInlineAttachments } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const PDF = Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n");

type Attachment = NonNullable<MessageMetadata["attachments"]>[number];

function inline(name: string, mimeType: string, bytes: Buffer): Attachment {
  return {
    id: crypto.randomUUID(),
    url: "",
    filename: name,
    mimeType,
    size: bytes.length,
    data: bytes.toString("base64"),
  };
}

/** A message row as it was written before files went to the storage. */
async function seedOldMessage(
  threadId: string,
  authorId: string,
  attachments: Attachment[],
): Promise<string> {
  const id = crypto.randomUUID();
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT set_config('vibe.seed_file_bytes', 'on', true)`,
    );
    await tx.insert(chatMessages).values({
      id,
      threadId,
      role: ChatMessageRole.USER,
      content: "old message",
      authorId,
      metadata: { attachments },
    });
  });
  return id;
}

async function readAttachments(id: string): Promise<Attachment[]> {
  const [row] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, id));
  return row?.metadata?.attachments ?? [];
}

/** Move only this row: the cursor starts right before it. */
async function moveOne(
  id: string,
  dryRun = false,
): Promise<MoveInlineAttachmentOutput> {
  const before = (BigInt(`0x${id.replaceAll("-", "")}`) - BigInt(1))
    .toString(16)
    .padStart(32, "0")
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
  const result = await moveInlineAttachments(
    { dryRun, scanLimit: 1, afterId: before },
    defaultLocale,
    logger,
  );
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return result.data;
}

describe("moving files out of message rows", () => {
  let owner: E2EAccount;
  let stranger: E2EAccount;
  let guest: JwtPayloadType;
  let otherGuest: JwtPayloadType;

  beforeAll(async () => {
    const run = crypto.randomUUID().slice(0, 8);
    owner = await createE2EUser(`e2e-move-a-${run}@example.invalid`);
    stranger = await createE2EUser(`e2e-move-b-${run}@example.invalid`);
    const asGuest = (account: E2EAccount): JwtPayloadType => ({
      isPublic: true,
      leadId: account.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    });
    guest = asGuest(owner);
    otherGuest = asGuest(stranger);
    for (const account of [owner, stranger]) {
      await seedPublicChatConsent(account);
      await seedGuestPublicChatConsent(account.user.leadId);
    }
    // Whether this machine is busy right now is not what these tests ask.
    spyOn(pause, "moveHasToWait").mockResolvedValue(null);
  });

  afterAll(async () => {
    mock.restore();
    await deleteE2EUser(owner);
    await deleteE2EUser(stranger);
  });

  const privateThread = (): Promise<string> =>
    seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "old files",
    });

  const filesOf = async (threadId = ""): Promise<string[]> =>
    (await getStorageAdapter().listFilesByThread(threadId)).map(({ id }) => id);

  /** Only these jobs: the dev database may hold others. */
  async function purgeNow(jobs: SQL): Promise<void> {
    const rows = await db
      .select({ id: storagePurgeJobs.id })
      .from(storagePurgeJobs)
      .where(jobs);
    await StoragePurgeRepository.runJobsNow(
      rows.map(({ id }) => id),
      logger,
    );
  }

  async function whoCanOpen(
    threadId: string,
    filename: string,
  ): Promise<Record<string, boolean>> {
    const open: Record<string, boolean> = {};
    for (const [name, viewer] of [
      ["owner", owner.user],
      ["stranger", stranger.user],
      ["guest", guest],
      ["otherGuest", otherGuest],
      ["nobody", undefined],
    ] as const) {
      const source = await ChatFileRepository.getFileSource(
        { threadId, filename },
        viewer,
        logger,
        defaultLocale,
      );
      open[name] = source !== null;
    }
    return open;
  }

  const kinds: Record<
    string,
    { thread: () => Promise<string>; author?: string; open: string[] }
  > = {
    "a private chat": { thread: privateThread, open: ["owner"] },
    "a chat shared with signed-in people": {
      thread: () =>
        seedThread(owner, {
          rootFolderId: DefaultFolderId.SHARED,
          title: "old files",
          published: true,
          rolesView: [UserPermissionRole.CUSTOMER],
        }),
      open: ["owner", "stranger"],
    },
    "a public chat": {
      thread: () =>
        seedThread(owner, {
          rootFolderId: DefaultFolderId.PUBLIC,
          title: "old files",
          published: true,
          rolesView: [UserPermissionRole.CUSTOMER, UserPermissionRole.PUBLIC],
        }),
      open: ["owner", "stranger", "guest", "otherGuest"],
    },
    "a public chat with a file of a deleted account": {
      thread: () =>
        seedThread(owner, {
          rootFolderId: DefaultFolderId.PUBLIC,
          title: "old files",
          published: true,
          rolesView: [UserPermissionRole.CUSTOMER, UserPermissionRole.PUBLIC],
        }),
      author: crypto.randomUUID(),
      open: ["owner", "stranger", "guest", "otherGuest"],
    },
    "a guest's chat": {
      thread: async () => {
        const id = await seedThread(owner, {
          rootFolderId: DefaultFolderId.BACKGROUND,
          title: "old files",
          rolesView: [UserPermissionRole.PUBLIC],
        });
        await db
          .update(chatThreads)
          .set({ userId: null })
          .where(eq(chatThreads.id, id));
        return id;
      },
      author: "lead",
      open: ["guest"],
    },
  };
  for (const [name, { thread, author, open }] of Object.entries(kinds)) {
    it(`the same people can open the file in ${name}`, async () => {
      const threadId = await thread();
      const id = await seedOldMessage(
        threadId,
        author === "lead" ? owner.user.leadId : (author ?? owner.user.id),
        [inline("old.png", "image/png", TINY_PNG)],
      );
      const before = await whoCanOpen(threadId, `inline-${id}-0.png`);
      expect(await moveOne(id)).toMatchObject({ moved: 1, files: 1 });
      const [file] = await readAttachments(id);
      expect(file).toMatchObject({
        filename: "old.png",
        mimeType: "image/png",
        size: TINY_PNG.length,
      });
      expect(file?.data).toBeUndefined();
      const ref = parseStorageFileRef(file?.url ?? "");
      expect(ref?.threadId).toBe(threadId);
      const after = await whoCanOpen(threadId, ref?.filename ?? "");
      expect(after).toEqual(before);
      expect(Object.keys(after).filter((viewer) => after[viewer])).toEqual(
        open,
      );
      const stored = await getStorageAdapter().readFileBytes(
        file?.id ?? "",
        threadId,
      );
      expect(stored?.bytes.equals(TINY_PNG)).toBe(true);
      // An address from before the move still opens the picture.
      expect(await whoCanOpen(threadId, `inline-${id}-0.png`)).toEqual(before);
    });
  }

  it("a dry run reads and counts every file and writes nothing", async () => {
    const threadId = await privateThread();
    const files = [
      inline("a.png", "image/png", TINY_PNG),
      inline("b.pdf", "application/pdf", PDF),
      inline("c.pdf", "application/pdf", TINY_PNG),
      { ...inline("d.png", "image/png", TINY_PNG), data: "not base64" },
    ];
    const id = await seedOldMessage(threadId, owner.user.id, files);
    expect(await moveOne(id, true)).toMatchObject({
      preview: true,
      matched: 1,
      files: 2,
      fileBytes: TINY_PNG.length + PDF.length,
      wrongType: 1,
      undecodable: 1,
      moved: 0,
      walBytes: null,
    });
    expect(await readAttachments(id)).toEqual(files);
    expect(await getStorageAdapter().listFilesByThread(threadId)).toEqual([]);

    // The real run takes the good files and leaves the others as they are.
    expect(await moveOne(id)).toMatchObject({ moved: 1, files: 2 });
    const [a, b, c, d] = await readAttachments(id);
    expect([a?.data, b?.data]).toEqual([undefined, undefined]);
    expect([c, d]).toEqual([files[2], files[3]]);
  });

  it("a file that comes back different leaves the message alone", async () => {
    const threadId = await privateThread();
    const files = [inline("a.png", "image/png", TINY_PNG)];
    const id = await seedOldMessage(threadId, owner.user.id, files);
    const storage = getStorageAdapter();
    const read = storage.readFileBytes.bind(storage);
    const broken = spyOn(storage, "readFileBytes").mockImplementation(
      async (...args) => {
        const file = await read(...args);
        return file && { ...file, bytes: Buffer.from(file.bytes).fill(0) };
      },
    );
    try {
      expect(await moveOne(id)).toMatchObject({ moved: 0, failed: 1 });
    } finally {
      broken.mockRestore();
    }
    expect(await readAttachments(id)).toEqual(files);
    expect(await storage.listFilesByThread(threadId)).toEqual([]);
  });

  it("a message that changes or disappears meanwhile keeps no stray file", async () => {
    const threadId = await privateThread();
    const storage = getStorageAdapter();
    const upload = storage.uploadFile.bind(storage);
    const during = async (
      change: (id: string) => Promise<void>,
    ): Promise<string> => {
      const id = await seedOldMessage(threadId, owner.user.id, [
        inline("a.png", "image/png", TINY_PNG),
        inline("b.pdf", "application/pdf", PDF),
      ]);
      const hook = spyOn(storage, "uploadFile").mockImplementation(
        async (...args) => {
          await change(id);
          return upload(...args);
        },
      );
      try {
        expect(await moveOne(id)).toMatchObject({
          moved: 0,
          changedMeanwhile: 1,
        });
      } finally {
        hook.mockRestore();
      }
      return id;
    };
    const changed = await during(async (id) => {
      const [first] = await readAttachments(id);
      await db
        .update(chatMessages)
        .set({ metadata: { attachments: first ? [first] : [] } })
        .where(eq(chatMessages.id, id));
    });
    expect(await readAttachments(changed)).toHaveLength(1);
    await during(async (id) => {
      await db.delete(chatMessages).where(eq(chatMessages.id, id));
    });
    expect(await storage.listFilesByThread(threadId)).toEqual([]);
  });

  it("waits while a server is busy and goes on at the same message", async () => {
    const id = await seedOldMessage(await privateThread(), owner.user.id, [
      inline("a.png", "image/png", TINY_PNG),
    ]);
    const busy = spyOn(pause, "moveHasToWait").mockResolvedValueOnce(
      "cpuSteal",
    );
    const stopped = await moveOne(id);
    expect(busy).toHaveBeenCalled();
    expect(stopped).toMatchObject({ stopped: "cpuSteal", moved: 0 });
    expect(stopped.nextCursor).not.toBe(id);
    expect(await moveOne(id)).toMatchObject({ stopped: null, moved: 1 });
  });

  it("deleting the message or the chat deletes the moved file", async () => {
    const storage = getStorageAdapter();
    const threadId = await privateThread();
    const [first = "", second = ""] = [
      await seedOldMessage(threadId, owner.user.id, [
        inline("a.png", "image/png", TINY_PNG),
      ]),
      await seedOldMessage(threadId, owner.user.id, [
        inline("b.pdf", "application/pdf", PDF),
      ]),
    ];
    await moveOne(first);
    await moveOne(second);
    const files = async (): Promise<string[]> =>
      (await storage.listFilesByThread(threadId)).map(
        (file) => file.messageId ?? "",
      );
    const waitFor = async (expected: string[]): Promise<void> => {
      for (let attempt = 0; attempt < 50; attempt++) {
        if ((await files()).length === expected.length) {
          break;
        }
        await Bun.sleep(100);
      }
      expect((await files()).toSorted()).toEqual(expected.toSorted());
    };
    await waitFor([first, second]);
    const message = await sendTestRequest({
      endpoint: messageByIdEndpoints.DELETE,
      urlPathParams: { threadId, messageId: first },
      data: { rootFolderId: DefaultFolderId.PRIVATE },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(message.success, JSON.stringify(message)).toBe(true);
    await waitFor([second]);
    const thread = await sendTestRequest({
      endpoint: threadByIdEndpoints.DELETE,
      urlPathParams: { threadId },
      data: { rootFolderId: DefaultFolderId.PRIVATE },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(thread.success, JSON.stringify(thread)).toBe(true);
    await waitFor([]);
  });

  it("deleting the account deletes the moved file, and nobody else's", async () => {
    const run = crypto.randomUUID().slice(0, 8);
    const leaving = await createE2EUser(`e2e-move-c-${run}@example.invalid`);
    const files: Record<string, { threadId: string; id: string }> = {};
    for (const [name, account] of Object.entries({ leaving, owner })) {
      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "old files",
      });
      const id = await seedOldMessage(threadId, account.user.id, [
        inline("a.png", "image/png", TINY_PNG),
      ]);
      await moveOne(id);
      files[name] = { threadId, id };
    }
    await deleteE2EUser(leaving);
    await purgeNow(eq(storagePurgeJobs.userId, leaving.user.id));
    expect(await filesOf(files.leaving?.threadId)).toEqual([]);
    expect(await filesOf(files.owner?.threadId)).toHaveLength(1);
  });

  it("the retention of guests knows the moved file", async () => {
    const lead = owner.user.leadId;
    const threadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.BACKGROUND,
      title: "old files",
    });
    await db
      .update(chatThreads)
      .set({ userId: null })
      .where(eq(chatThreads.id, threadId));
    await moveOne(
      await seedOldMessage(threadId, lead, [
        inline("a.png", "image/png", TINY_PNG),
      ]),
    );
    const [file] = await getStorageAdapter().listFilesByThread(threadId);
    if (!file) {
      return expect.unreachable("No file was moved");
    }
    const verdict = (threads: string[]): string =>
      classifyGuestMedia(
        file,
        new Set(threads),
        new Set([lead.toLowerCase()]),
        new Date(Date.now() + 60_000),
      );
    // As long as the chat is there the file stays, whatever its age.
    expect(verdict([threadId.toLowerCase()])).toBe("storedThread");
    expect(verdict([])).toBe("delete");
    const jobId = await enqueueStoragePurge(db, {
      reason: "leadRetention",
      userId: null,
      leadIds: [lead],
      threadIds: [],
    });
    await purgeNow(eq(storagePurgeJobs.id, jobId ?? ""));
    expect(await filesOf(threadId)).toEqual([]);
  });

  it("a moved file posted into another chat becomes a file of that chat", async () => {
    const from = await privateThread();
    const id = await seedOldMessage(from, owner.user.id, [
      inline("a.png", "image/png", TINY_PNG),
    ]);
    await moveOne(id);
    const [moved] = await readAttachments(id);
    const copyBy = async (account: E2EAccount): Promise<Attachment[]> => {
      const threadId = await seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "copy",
      });
      const posted = await sendTestRequest({
        endpoint: messagesEndpoints.POST,
        urlPathParams: { threadId },
        data: {
          rootFolderId: DefaultFolderId.PRIVATE,
          role: ChatMessageRole.USER,
          content: "copy",
          metadata: { attachments: moved ? [moved] : [] },
        },
        user: account.user,
        toolExecutionContext: undefined,
      });
      if (!posted.success) {
        return expect.unreachable(posted.message);
      }
      return readAttachments(posted.data.messageId);
    };
    expect(await copyBy(stranger)).toEqual([]);
    const [copy] = await copyBy(owner);
    const place = parseStorageUrl(copy?.url ?? "");
    expect(place?.threadId).not.toBe(from);
    await db.delete(chatThreads).where(eq(chatThreads.id, from));
    expect(
      (
        await getStorageAdapter().readFileBytes(
          place?.fileId ?? "",
          place?.threadId ?? "",
        )
      )?.bytes.equals(TINY_PNG),
    ).toBe(true);
  });

  it("a row takes no new file bytes, but an old one can still change", async () => {
    const threadId = await privateThread();
    const file = inline("a.png", "image/png", TINY_PNG);
    const insert = async (attachment: Attachment): Promise<boolean> =>
      db
        .insert(chatMessages)
        .values({
          threadId,
          role: ChatMessageRole.USER,
          content: "new",
          metadata: { attachments: [attachment] },
        })
        .then(
          () => true,
          () => false,
        );
    expect(await insert(file)).toBe(false);
    expect(
      await insert({
        ...file,
        data: undefined,
        url: `data:image/png;base64,${TINY_PNG.toString("base64")}`,
      }),
    ).toBe(false);
    expect(
      await insert({ ...file, data: undefined, url: "/files/a.png" }),
    ).toBe(true);

    const id = await seedOldMessage(threadId, owner.user.id, [file]);
    const update = async (metadata: MessageMetadata): Promise<boolean> =>
      db
        .update(chatMessages)
        .set({ metadata })
        .where(eq(chatMessages.id, id))
        .then(
          () => true,
          () => false,
        );
    expect(
      await update({ attachments: [file], voterIds: [owner.user.id] }),
    ).toBe(true);
    expect(
      await update({
        attachments: [file, inline("b.pdf", "application/pdf", PDF)],
      }),
    ).toBe(false);
    expect(await update({ attachments: [] })).toBe(true);
  });
});
