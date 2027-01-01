/**
 * E2E: put incognito chats, each with a stored image, into a browser. Such
 * chats live only in the browser, so the legacy localStorage store is seeded, which
 * largeStorage migrates into IndexedDB on first read.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { BrowserContext, Page } from "playwright";
import { expect } from "vitest";

import { getStorageAdapter } from "../storage/index";
import { TINY_PNG } from "./e2e-seed";

const TEXT = "Here is your picture";

export interface SeededIncognitoChat {
  path: string;
  fileId: string;
  fileUrl: string;
  text: string;
  /** `gotoReady` condition: the text is there and the image has loaded. */
  showsWhole: (page: Page) => () => Promise<void>;
  removeFile: () => Promise<void>;
}

interface IncognitoChatSeed {
  title: string;
  /** Guest id the image is stored under. */
  leadId: string;
  /** Account that made the chat while signed in. */
  accountId?: string;
  /** The browser holds a list of owners that it cannot read. */
  ownersDamaged?: boolean;
  /** A picture kept in the message itself, as incognito uploads are. */
  inlinePicture?: string;
}

type StoreEntry = { [field: string]: StoreValue };
type StoreValue =
  | string
  | number
  | boolean
  | null
  | StoreEntry
  | string[]
  | StoreEntry[];

export async function seedIncognitoChat(
  browser: { context: BrowserContext; baseUrl: string },
  seed: IncognitoChatSeed,
): Promise<SeededIncognitoChat> {
  const [chat] = await seedIncognitoChats(browser, [seed]);
  if (!chat) {
    // eslint-disable-next-line restricted/restricted-syntax -- test setup failure
    throw new Error("[e2e] incognito chat not seeded");
  }
  return chat;
}

/** Replaces whatever incognito chats the browser had. */
export async function seedIncognitoChats(
  { context, baseUrl }: { context: BrowserContext; baseUrl: string },
  seeds: readonly IncognitoChatSeed[],
): Promise<SeededIncognitoChat[]> {
  const threads: StoreEntry = {};
  const messages: StoreEntry = {};
  const owners: StoreEntry = {};
  const chats = await Promise.all(
    seeds.map((seed) => seedOne(seed, { threads, messages, owners })),
  );
  // A bare same-origin page: no app code runs before the chats are in place.
  const blank = await context.newPage();
  await blank.goto(`${baseUrl}/robots.txt`);
  await blank.evaluate(
    (entries) => {
      for (const [key, value] of Object.entries(entries)) {
        // eslint-disable-next-line restricted/no-browser-globals -- runs inside the page
        localStorage.setItem(key, value);
      }
    },
    {
      incognito_threads: JSON.stringify(threads),
      incognito_messages: JSON.stringify(messages),
      incognito_owners: seeds.some((seed) => seed.ownersDamaged)
        ? JSON.stringify(owners).slice(0, -1)
        : JSON.stringify(owners),
    },
  );
  await blank.close();
  return chats;
}

async function seedOne(
  options: IncognitoChatSeed,
  store: { threads: StoreEntry; messages: StoreEntry; owners: StoreEntry },
): Promise<SeededIncognitoChat> {
  const threadId = crypto.randomUUID();
  const storage = getStorageAdapter();
  const stored = await storage.uploadFile(TINY_PNG, {
    filename: "photo.png",
    mimeType: "image/png",
    threadId,
    leadId: options.leadId,
  });
  const at = new Date().toISOString();
  store.threads[threadId] = {
    id: threadId,
    userId: "incognito",
    leadId: null,
    title: options.title,
    rootFolderId: DefaultFolderId.INCOGNITO,
    folderId: null,
    status: "active",
    pinned: false,
    archived: false,
    tags: [],
    published: false,
    streamingState: "idle",
    canEdit: true,
    canDelete: true,
    canPost: true,
    createdAt: at,
    updatedAt: at,
  };
  const messageId = crypto.randomUUID();
  store.messages[messageId] = {
    id: messageId,
    threadId,
    role: "assistant",
    content: `${TEXT}\n\n![photo](${stored.url})`,
    parentId: null,
    sequenceId: null,
    authorId: "incognito",
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: options.inlinePicture
      ? {
          attachments: [
            {
              id: crypto.randomUUID(),
              url: "",
              filename: options.inlinePicture,
              mimeType: "image/png",
              size: TINY_PNG.length,
              data: Buffer.from(TINY_PNG).toString("base64"),
            },
          ],
        }
      : {},
    upvotes: 0,
    downvotes: 0,
    createdAt: at,
    updatedAt: at,
  };
  if (options.accountId) {
    store.owners[threadId] = options.accountId;
  }
  return {
    path: `/threads/${DefaultFolderId.INCOGNITO}/${threadId}`,
    fileId: stored.fileId,
    fileUrl: stored.url,
    text: TEXT,
    showsWhole: (page) => async (): Promise<void> => {
      await page.getByText(TEXT).first().waitFor();
      const image = page.locator(`img[src*="${stored.fileId}"]`).first();
      await image.waitFor({ state: "attached" });
      const deadline = Date.now() + 30_000;
      while (
        !(await image.evaluate(
          (element) =>
            element instanceof HTMLImageElement && element.naturalWidth > 0,
        ))
      ) {
        expect(Date.now(), "the image did not load").toBeLessThan(deadline);
        await Bun.sleep(250);
      }
    },
    removeFile: () => storage.deleteFile(stored.fileId, threadId),
  };
}
