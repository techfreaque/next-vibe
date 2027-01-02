import "server-only";

import { allToolNames } from "next-vibe/core/core-utils/path";

import { aiToolPolicy } from "@/generated/endpoints/meta/ai-tool-policy";

/** Every tool whose result may stand where everybody reads it. */
export const TOOLS_OPEN_IN_PUBLIC_CHAT: ReadonlySet<string> = new Set(
  aiToolPolicy
    .filter(({ allowedInPublicChat }) => allowedInPublicChat)
    .map(({ toolName }) => toolName),
);

let closed: ReadonlySet<string> | undefined;

/**
 * Every tool an AI may not run where everybody reads the answer. A tool is
 * closed until its definition says `allowedInPublicChat`, so one added later
 * never shows the writer's account, company, chats or files by accident.
 */
export function toolsClosedInPublicChat(): ReadonlySet<string> {
  closed ??= new Set(
    [...allToolNames()].filter((name) => !TOOLS_OPEN_IN_PUBLIC_CHAT.has(name)),
  );
  return closed;
}
