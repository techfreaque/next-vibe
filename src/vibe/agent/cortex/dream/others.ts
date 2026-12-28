import "server-only";

/**
 * The file with what others wrote: one line each, its source in front, until
 * the person confirms or removes it.
 */
import { and, desc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import { cortexNodes } from "../db";
import { cortexDreamLines } from "./db";
import { FROM_OTHERS } from "./paths";

const SHOWN = 20;

type Sourced = Pick<typeof cortexDreamLines.$inferSelect, "source" | "text">;

function sourced({ source, text }: Sourced): string {
  return `${source}: ${text}`;
}

/** A line as it stands in the file. */
export function entryOf(line: Sourced): string {
  return `- ${sourced(line)}`;
}

/** The file with new lines. */
export function withLines(
  before: string | undefined,
  title: string,
  lines: readonly Sourced[],
): string {
  return `${before?.trimEnd() ?? `# ${title}\n`}\n${lines.map(entryOf).join("\n")}\n`;
}

/** What the person said yes to in a chat: the assistant may use it at once. */
export async function agreedLines(userId: string): Promise<string[]> {
  const rows = await db
    .select({
      source: cortexDreamLines.source,
      text: cortexDreamLines.text,
      file: cortexNodes.content,
    })
    .from(cortexDreamLines)
    .innerJoin(
      cortexNodes,
      and(
        eq(cortexNodes.userId, cortexDreamLines.userId),
        eq(cortexNodes.path, FROM_OTHERS),
        eq(cortexNodes.isDeleted, false),
      ),
    )
    .where(
      and(
        eq(cortexDreamLines.userId, userId),
        eq(cortexDreamLines.agreed, true),
        eq(cortexDreamLines.state, "open"),
      ),
    )
    .orderBy(desc(cortexDreamLines.createdAt), desc(cortexDreamLines.id))
    .limit(SHOWN);
  // The person can also remove a line in the file itself.
  return rows
    .filter((line) => line.file?.split("\n").includes(entryOf(line)))
    .map(sourced)
    .toReversed();
}
