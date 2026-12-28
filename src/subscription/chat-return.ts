"use client";

/**
 * People who run out of credits mid-chat come to the credits pages and leave
 * for the checkout. This keeps where they came from in the browser, so the
 * page after paying can lead back to the same chat.
 */

import type { EndpointLogger } from "next-vibe/logger/types";
import { getPreviousPaths } from "next-vibe/ui/lib/dom";
import { getCurrentPathname } from "next-vibe/ui/lib/location";
import { storage } from "next-vibe/ui/lib/storage";
import { z } from "zod";

const STORE_KEY = "checkout-chat-return";
/** A crypto payment can take hours; an older chat is not "your chat". */
const KEEP_MS = 24 * 60 * 60 * 1000;

const storedSchema = z.object({ path: z.string(), at: z.number() });

/** `/en-US/threads/<folder>/…`: folders and chats, nothing else. */
const CHAT_PATH = /^\/[a-z]{2}-[A-Za-z]+\/threads\/[a-z-]+(?:\/[\w-]+)*\/?$/i;

export interface ChatReturn {
  path: string;
  /** Something typed and not sent is waiting there. */
  unsent: boolean;
}

/** The page this tab was on before the credits pages, when it was a chat. */
function cameFromChat(): string | null {
  const before = getPreviousPaths().find(
    (path) => !path.includes("/subscription"),
  );
  return before && CHAT_PATH.test(before) ? before : null;
}

export async function rememberChat(logger: EndpointLogger): Promise<void> {
  const here = getCurrentPathname();
  const path = CHAT_PATH.test(here) ? here : cameFromChat();
  if (path) {
    await storage.setItem(
      STORE_KEY,
      JSON.stringify({ path, at: Date.now() }),
      logger,
    );
  }
}

/** Where the chat keeps an unsent message for this address. */
export function draftKeyOf(path: string): string | null {
  const [root, ...rest] = path.split("/").filter(Boolean).slice(2);
  const last = rest.at(-1);
  if (!root || !last) {
    return null;
  }
  if (last !== "new") {
    return `chat-draft:${last}`;
  }
  const folder = rest.at(-2);
  return folder ? `chat-draft:${root}:${folder}:new` : `chat-draft:${root}:new`;
}

export async function readChatReturn(
  logger: EndpointLogger,
): Promise<ChatReturn | null> {
  const raw = await storage.getItem(STORE_KEY, logger);
  if (!raw) {
    return null;
  }
  const stored = storedSchema.safeParse(parseJson(raw));
  if (
    !stored.success ||
    !CHAT_PATH.test(stored.data.path) ||
    Date.now() - stored.data.at > KEEP_MS
  ) {
    return null;
  }
  const { path } = stored.data;
  const key = draftKeyOf(path);
  const draft = key ? await storage.getItem(key, logger) : null;
  return { path, unsent: Boolean(draft?.trim()) };
}

function parseJson(raw: string): ReturnType<typeof JSON.parse> {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
