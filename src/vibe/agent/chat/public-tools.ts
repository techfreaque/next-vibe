import "server-only";

import { allToolNames } from "next-vibe/core/core-utils/path";

let closed: Promise<ReadonlySet<string>> | undefined;

/**
 * Every tool an AI may not run where everybody reads the answer. A tool is
 * closed until its definition says `allowedInPublicChat`, so one added later
 * never shows the writer's account, company, chats or files by accident.
 */
export function toolsClosedInPublicChat(): Promise<ReadonlySet<string>> {
  closed ??= import("@/generated/endpoints/meta/ai-tool-policy").then(
    ({ aiToolPolicy }) => {
      const open = new Set(
        aiToolPolicy
          .filter(({ allowedInPublicChat }) => allowedInPublicChat)
          .map(({ toolName }) => toolName),
      );
      return new Set([...allToolNames()].filter((name) => !open.has(name)));
    },
  );
  return closed;
}
