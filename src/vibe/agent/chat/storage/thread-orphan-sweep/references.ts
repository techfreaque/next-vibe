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

const UUID_PATH_PATTERN =
  "/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/";

/**
 * Lowercase ids of every storage namespace currently referenced by a Studio
 * result/settings URL, a /v1 result URL, a voice clip or a live Cortex file.
 * Runs one pass per table and extracts matched UUIDs in SQL so full-bucket
 * sweeps do not repeat full-table LIKE scans per chunk or transfer large
 * content/settings blobs.
 */
export async function findAllReferencedNamespaces(): Promise<Set<string>> {
  const [studioUrl, studioSettings, jobs, voices, cortex] = await Promise.all([
    db.execute<{ id: string }>(sql`
      SELECT DISTINCT lower((regexp_matches(${studioGenerations.url}, ${UUID_PATH_PATTERN}, 'gi'))[1]) AS id
      FROM ${studioGenerations}
      WHERE ${studioGenerations.url} IS NOT NULL
    `),
    db.execute<{ id: string }>(sql`
      SELECT DISTINCT lower((regexp_matches(${studioGenerations.settings}::text, ${UUID_PATH_PATTERN}, 'gi'))[1]) AS id
      FROM ${studioGenerations}
      WHERE ${studioGenerations.settings} IS NOT NULL
    `),
    db.execute<{ id: string }>(sql`
      SELECT DISTINCT lower((regexp_matches(${v1MediaJobs.resultUrl}, ${UUID_PATH_PATTERN}, 'gi'))[1]) AS id
      FROM ${v1MediaJobs}
      WHERE ${v1MediaJobs.resultUrl} IS NOT NULL
    `),
    db.execute<{ id: string }>(sql`
      SELECT DISTINCT lower((regexp_matches(${customVoices.sampleUrl}, ${UUID_PATH_PATTERN}, 'gi'))[1]) AS id
      FROM ${customVoices}
      WHERE ${customVoices.sampleUrl} IS NOT NULL
    `),
    db.execute<{ id: string }>(sql`
      SELECT DISTINCT lower((regexp_matches(${cortexNodes.content}, ${UUID_PATH_PATTERN}, 'gi'))[1]) AS id
      FROM ${cortexNodes}
      WHERE ${cortexNodes.isDeleted} = false AND ${cortexNodes.content} IS NOT NULL
    `),
  ]);

  const found = new Set<string>();
  for (const res of [studioUrl, studioSettings, jobs, voices, cortex]) {
    for (const row of res.rows) {
      if (row.id) {
        found.add(row.id);
      }
    }
  }
  return found;
}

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
