import "server-only";

/** The log of a day, and when the weekly review is due. */
import { asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import { cortexDreamPieces } from "./db";
import { DREAM_LOG } from "./paths";
import type { DreamProposal } from "./proposal";

const REVIEW_EVERY_MS = 6 * 24 * 60 * 60 * 1000;
const REVIEW_FILE = new RegExp(
  `^${DREAM_LOG}/(\\d{4}-\\d{2}-\\d{2})-week\\.md$`,
);

export function logPath(day: string): string {
  return `${DREAM_LOG}/${day}.md`;
}

export function reviewPath(day: string): string {
  return `${DREAM_LOG}/${day}-week.md`;
}

/**
 * The log of the day gets what the person reads in the morning. The text of a
 * later piece speaks for the whole night, so it takes the place of `told`.
 */
export function withLog(
  proposal: DreamProposal,
  day: string,
  before: string | undefined,
  told: string,
): DreamProposal {
  if (proposal.summary === "") {
    return proposal;
  }
  const path = logPath(day);
  const log = before?.trimEnd() ?? `# ${day}`;
  const rest =
    told !== "" && log.endsWith(told)
      ? log.slice(0, -told.length).trimEnd()
      : log;
  return {
    ...proposal,
    changes: [
      ...proposal.changes.filter((change) => change.path !== path),
      { kind: "write", path, content: `${rest}\n\n${proposal.summary}\n` },
    ],
  };
}

/** Is the weekly review due? Not before there was a week to look back on. */
export async function reviewDue(
  userId: string,
  paths: Iterable<string>,
  now: Date,
): Promise<boolean> {
  const last = [...paths]
    .flatMap((path) => REVIEW_FILE.exec(path)?.[1] ?? [])
    .toSorted()
    .at(-1);
  const [first] = last
    ? []
    : await db
        .select({ at: cortexDreamPieces.createdAt })
        .from(cortexDreamPieces)
        .where(eq(cortexDreamPieces.userId, userId))
        .orderBy(asc(cortexDreamPieces.createdAt))
        .limit(1);
  const since = last ? new Date(`${last}T00:00:00Z`) : first?.at;
  return (
    since !== undefined && now.getTime() - since.getTime() >= REVIEW_EVERY_MS
  );
}
