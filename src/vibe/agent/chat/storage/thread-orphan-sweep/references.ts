/**
 * Thread-less storage namespaces that a Studio generation, a /v1 media job,
 * a cloned voice's reference clip or a Cortex file (media kept with
 * cortex-save-media) still points into. Shared by the orphan sweep (never
 * deletes them) and the thread file route (still serves them after their
 * thread row is gone).
 */

import "server-only";

import { and, eq, like, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { v1MediaJobs } from "@/v1/db";

import { cortexNodes } from "../../../cortex/db";
import { studioGenerations } from "../../../media-studio/db";
import { customVoices } from "../../../text-to-speech/voices/db";
import { referencedNamespaces } from "./selection";

/** Lowercase ids of `ids` that a Studio result/settings URL, a /v1 result URL, a voice clip or a live Cortex file points into. */
export async function findReferencedNamespaces(
  ids: readonly string[],
): Promise<Set<string>> {
  if (ids.length === 0) {
    return new Set();
  }
  const candidates = new Set(ids.map((id) => id.toLowerCase()));
  const studioRows = await db
    .select({
      url: studioGenerations.url,
      settingsText: sql<string | null>`${studioGenerations.settings}::text`,
    })
    .from(studioGenerations)
    .where(
      or(
        ...ids.flatMap((id) => [
          like(studioGenerations.url, `%/${id}/%`),
          sql`${studioGenerations.settings}::text LIKE ${`%/${id}/%`}`,
        ]),
      ),
    );
  const jobRows = await db
    .select({ url: v1MediaJobs.resultUrl })
    .from(v1MediaJobs)
    .where(or(...ids.map((id) => like(v1MediaJobs.resultUrl, `%/${id}/%`))));
  const voiceRows = await db
    .select({ url: customVoices.sampleUrl })
    .from(customVoices)
    .where(or(...ids.map((id) => like(customVoices.sampleUrl, `%/${id}/%`))));
  // Saved media: the Cortex file's frontmatter carries the copy's URL. A
  // tombstoned (deleted) file no longer keeps its copy.
  const cortexRows = await db
    .select({ content: cortexNodes.content })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.isDeleted, false),
        or(...ids.map((id) => like(cortexNodes.content, `%/${id}/%`))),
      ),
    );
  return referencedNamespaces(
    [
      ...studioRows.flatMap((row) => [row.url, row.settingsText]),
      ...jobRows.map((row) => row.url),
      ...voiceRows.map((row) => row.url),
      ...cortexRows.map((row) => row.content),
    ],
    candidates,
  );
}
