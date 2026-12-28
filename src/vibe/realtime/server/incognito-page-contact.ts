import { createHash } from "node:crypto";

import type { EndpointLogger } from "../../logger/types";

export function logIncognitoPageContact(
  logger: EndpointLogger,
  channel: string,
  observation:
    | { kind: "joined" | "left"; at: number; connection: string }
    | {
        kind: "finished";
        at: number;
        startedAt: number;
        reportedModelUsd: number;
        estimatedModelUsd: number;
        deductedCredits: number;
      },
): void {
  const chat = createHash("sha256").update(channel).digest("hex");
  // One line lets operators reconstruct overlapping tabs across both hubs.
  // Never emit the scope, thread ID, messages or socket request metadata.
  logger.info(
    `[Incognito page contact] ${JSON.stringify({ chat, ...observation })}`,
  );
}
