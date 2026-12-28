import "server-only";

/**
 * What the person said yes to in a chat, as a memory run looked it up. The
 * assistant may use it at once, with its source, until the person confirms or
 * removes it.
 */
import { and, desc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import { cortexNodes } from "../db";
import { cortexDreamLines } from "./db";
import { FROM_OTHERS } from "./paths";

const SHOWN = 20;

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
    .filter(({ source, text, file }) => file?.includes(`${source}: ${text}`))
    .map(({ source, text }) => `${source}: ${text}`)
    .toReversed();
}
