/**
 * A chat image link that joins one stored file's name with another thread's id
 * still opens the caller's own file, and never another person's (prod
 * DijfGa0IbWgI1xun 2026-12-24). Runs against the Atlas dev DB and storage.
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
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { cortexDownloadUrl } from "../../../../../cortex/_shared/document-download";
import { cortexNodes } from "../../../../../cortex/db";
import { CortexNodeType } from "../../../../../cortex/enum";
import { agentEnv } from "../../../../../env";
import { getStorageAdapter } from "../../../../storage";
import {
  forgetStoredFileOwner,
  recordStoredFileOwner,
} from "../../../../storage/owner-index/index-store";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "../../../../storage/storage-url";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  type SeededFile,
  seedThread,
  seedThreadFile,
  TINY_PNG,
} from "../../../../testing/e2e-seed";
import { ChatFileRepository } from "./repository";
import { SignedChatFileUrlsRepository } from "../../signed-urls/repository";
import { scopedTranslation } from "./i18n";
import { ChatMediaNames } from "../../../../storage/chat-media-names";
import { readOwnStorageFile } from "../../../../../tools/fetch-url-content/own-storage-file";

const logger = createEndpointLogger(false, defaultLocale);

describe("own file named under another thread id", () => {
  let owner: E2EAccount;
  let stranger: E2EAccount;
  let fileThreadId: string;
  let otherThreadId: string;
  let strangerThreadId: string;
  let file: SeededFile;
  const storageType = Object.getOwnPropertyDescriptor(
    agentEnv,
    "CHAT_STORAGE_TYPE",
  );

  beforeAll(async () => {
    const run = crypto.randomUUID().slice(0, 8);
    owner = await createE2EUser(`e2e-own-file-${run}@example.invalid`);
    stranger = await createE2EUser(`e2e-own-file-b-${run}@example.invalid`);
    const seed = (account: E2EAccount): Promise<string> =>
      seedThread(account, {
        rootFolderId: DefaultFolderId.PRIVATE,
        title: `own file ${run}`,
      });
    fileThreadId = await seed(owner);
    otherThreadId = await seed(owner);
    strangerThreadId = await seed(stranger);
    file = await seedThreadFile(owner, fileThreadId, {
      name: "image.png",
      mimeType: "image/png",
      bytes: TINY_PNG,
    });
    // Object storage records the owner on upload; the dev adapter does not.
    await recordStoredFileOwner({
      id: file.fileId,
      threadId: fileThreadId,
      filename: file.filename,
      uploadedBy: owner.user.id,
    });
    // The adapter is fixed now. Object storage resolves a file only under the
    // thread that holds it.
    spyOn(getStorageAdapter(), "getFileMetadata").mockImplementation(
      (fileId, threadId) =>
        Promise.resolve(
          fileId === file.fileId && threadId === fileThreadId
            ? {
                id: file.fileId,
                threadId: fileThreadId,
                filename: file.filename,
                originalFilename: file.name,
                mimeType: file.mimeType,
                size: file.bytes,
                uploadedAt: new Date(),
                uploadedBy: owner.user.id,
              }
            : null,
        ),
    );
    Object.defineProperty(agentEnv, "CHAT_STORAGE_TYPE", {
      ...storageType,
      value: "s3",
    });
  });

  afterAll(async () => {
    mock.restore();
    if (storageType) {
      Object.defineProperty(agentEnv, "CHAT_STORAGE_TYPE", storageType);
    }
    await forgetStoredFileOwner({ id: file.fileId, threadId: fileThreadId });
    await file.remove();
    await deleteE2EUser(owner);
    await deleteE2EUser(stranger);
  });

  it("serves it to its owner from the thread that holds it", async () => {
    for (const threadId of [otherThreadId, crypto.randomUUID()]) {
      expect(
        await ChatFileRepository.getFileSource(
          { threadId, filename: file.filename },
          owner.user,
          logger,
          defaultLocale,
        ),
      ).toMatchObject({ threadId: fileThreadId, filename: file.filename });
    }
  });

  it("finds it by the short name a model reads, under any thread id (prod sncwfMX1wwicOPpJ 2026-12-31)", async () => {
    const shortName = await new ChatMediaNames(owner.user, defaultLocale, logger, true).modelText(
      buildStorageFilePath(fileThreadId, file.filename),
    );
    expect(shortName).toMatch(/^[a-z]+-[a-z]+-[0-9a-f]{24}\.png$/);
    for (const threadId of [fileThreadId, otherThreadId, crypto.randomUUID()]) {
      const link = { threadId, filename: shortName };
      expect(await ChatFileRepository.getFileSource(link, owner.user, logger, defaultLocale)).toMatchObject({
        threadId: fileThreadId,
        filename: file.filename,
      });
      const url = `https://unbottled.ai${buildStorageFilePath(threadId, shortName)}`;
      const read = (user: E2EAccount["user"]): ReturnType<typeof readOwnStorageFile> =>
        readOwnStorageFile({ url, user, locale: defaultLocale, logger });
      // The seed wrote real local bytes.
      Object.defineProperty(agentEnv, "CHAT_STORAGE_TYPE", { ...storageType, value: "filesystem" });
      expect(await read(owner.user)).toMatchObject({ mimeType: "image/png" });
      expect(await read(stranger.user)).toBeNull();
      Object.defineProperty(agentEnv, "CHAT_STORAGE_TYPE", { ...storageType, value: "s3" });
    }
    expect(
      await ChatFileRepository.getFileSource(
        { threadId: strangerThreadId, filename: shortName },
        stranger.user,
        logger,
        defaultLocale,
      ),
    ).toBeNull();
  });

  it("serves a signed download for a file found under its actual thread id", async () => {
    const path = buildStorageFilePath(otherThreadId, file.filename);
    const signed = await SignedChatFileUrlsRepository.sign(
      { paths: [path] },
      owner.user,
      logger,
      defaultLocale,
      undefined,
    );
    expect(signed.success).toBe(true);
    const link = signed.success ? signed.data.urls[0] : undefined;
    expect(link?.path).toBe(path);
    const ref = link && parseStorageFileRef(link.url);
    expect(ref).toEqual({ threadId: fileThreadId, filename: file.filename });
    if (!link || !ref) {
      return;
    }

    // The lookup emulates object storage, while the seed wrote real local bytes.
    Object.defineProperty(agentEnv, "CHAT_STORAGE_TYPE", {
      ...storageType,
      value: "filesystem",
    });
    const response = await ChatFileRepository.getFileResponse(
      ref,
      undefined,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      new Request(new URL(link.url, "http://localhost:3000")),
    ).finally(() => {
      Object.defineProperty(agentEnv, "CHAT_STORAGE_TYPE", {
        ...storageType,
        value: "s3",
      });
    });
    expect("isStreamingResponse" in response).toBe(true);
    if ("isStreamingResponse" in response) {
      expect(response.response.status).toBe(200);
      expect(await response.response.bytes()).toEqual(new Uint8Array(TINY_PNG));
    }
  });

  it("sends the owner of a Cortex file to its download when a link names its id as a chat file", async () => {
    const id = crypto.randomUUID();
    const path = `/documents/board/${id.slice(0, 8)}.ino`;
    await db.insert(cortexNodes).values({
      id,
      userId: owner.user.id,
      path,
      nodeType: CortexNodeType.FILE,
      content: "void setup() {}",
      size: 15,
    });
    const open = (account: E2EAccount, filename: string): ReturnType<typeof ChatFileRepository.getFileResponse> => {
      const ref = { threadId: otherThreadId, filename };
      return ChatFileRepository.getFileResponse(
        ref,
        account.user,
        logger,
        scopedTranslation.scopedT(defaultLocale).t,
        defaultLocale,
        new Request(new URL(buildStorageFilePath(ref.threadId, filename), "http://localhost:3000")),
      );
    };
    const response = await open(owner, `${id}.ino`);
    expect("isStreamingResponse" in response).toBe(true);
    if ("isStreamingResponse" in response) {
      expect(response.response.status).toBe(302);
      expect(response.response.headers.get("Location")).toBe(cortexDownloadUrl("", defaultLocale, path));
    }
    // Another extension, and another person's thread, stay refused.
    expect("isStreamingResponse" in (await open(owner, `${id}.png`))).toBe(false);
    expect("isStreamingResponse" in (await open(stranger, `${id}.ino`))).toBe(false);
    await db.delete(cortexNodes).where(eq(cortexNodes.id, id));
  });

  it("answers an AI tool that invents a file id with the caller's own paths", async () => {
    const listing = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue(
      [owner, stranger].map(({ user }, index) => ({
        id: file.fileId,
        threadId: fileThreadId,
        filename: index === 0 ? file.filename : "other-person.png",
        originalFilename: file.name,
        mimeType: file.mimeType,
        size: file.bytes,
        uploadedAt: new Date(),
        uploadedBy: user.id,
      })),
    );
    const read = (caller?: string): ReturnType<typeof ChatFileRepository.getFile> =>
      ChatFileRepository.getFile(
        { threadId: fileThreadId, filename: `${crypto.randomUUID()}.png` },
        owner.user,
        logger,
        defaultLocale,
        caller,
      );
    try {
      const missing = await read("describe-image");
      expect(missing.failure).toBe("attachment-thread-has-no-matching-file");
      expect(missing.ownFilePaths).toEqual([
        buildStorageFilePath(fileThreadId, file.filename),
      ]);
      // A browser request is not told what else the chat holds.
      expect((await read()).ownFilePaths).toBeUndefined();
    } finally {
      listing.mockRestore();
    }
  });

  it("refuses it to anyone else and refuses a name nobody stored", async () => {
    expect(
      await ChatFileRepository.getFileSource(
        { threadId: strangerThreadId, filename: file.filename },
        stranger.user,
        logger,
        defaultLocale,
      ),
    ).toBeNull();
    expect(
      await ChatFileRepository.getFileSource(
        { threadId: otherThreadId, filename: `${crypto.randomUUID()}.png` },
        owner.user,
        logger,
        defaultLocale,
      ),
    ).toBeNull();
  });

  it("keeps a failed retryable metadata read out of permanent signing refusals", async () => {
    spyOn(getStorageAdapter(), "getFileMetadata").mockImplementation(
      (fileId, threadId) =>
        fileId === file.fileId && threadId === fileThreadId
          ? Promise.reject(new Error("Fixture object store unavailable"))
          : Promise.resolve(null),
    );
    const storedThreadPath = buildStorageFilePath(otherThreadId, file.filename);
    const noThreadPath = buildStorageFilePath(crypto.randomUUID(), file.filename);
    const result = await SignedChatFileUrlsRepository.sign(
      { paths: [storedThreadPath, noThreadPath] },
      owner.user,
      logger,
      defaultLocale,
      undefined,
    );
    expect(result).toMatchObject({
      success: true,
      data: { urls: [], missingReasons: { "metadata-read-failed": 2 } },
    });
    if (result.success) {
      expect(result.data.refusedPaths).toBeUndefined();
    }
  });
});
