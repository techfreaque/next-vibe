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

import { cortexNodeRevisions, cortexNodes } from "../../../cortex/db";
import { CortexRevisionOperation } from "../../../cortex/revisions/enum";
import { studioGenerations } from "../../../media/media-studio/db";
import { customVoices } from "../../../media/text-to-speech/voices/db";
import { findStorageUrls, parseStorageFileRef } from "../storage-url";
import { referencedNamespaces } from "./selection";

const UUID_PATH_PATTERN =
  "/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/";
const STORED_OBJECT_PATH = new RegExp(
  `/chat-attachments${UUID_PATH_PATTERN}([A-Za-z0-9_-]+\\.[A-Za-z0-9]+)(?=[?#"'\\s),\\]}]|$)`,
  "gi",
);

/**
 * Lowercase ids of every storage namespace currently referenced by a Studio
 * result/settings URL, a /v1 result URL, a voice clip or a Cortex file, live or
 * in the trash.
 * Runs one pass per table and extracts matched UUIDs in SQL so full-bucket
 * sweeps do not repeat full-table LIKE scans per chunk or transfer large
 * content/settings blobs.
 */
export async function findAllReferencedNamespaces(): Promise<Set<string>> {
  const sources = await Promise.all([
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
    db.execute<{ id: string }>(sql`
      SELECT DISTINCT lower((regexp_matches(${cortexNodeRevisions.beforeContent}, ${UUID_PATH_PATTERN}, 'gi'))[1]) AS id
      FROM ${cortexNodeRevisions}
      WHERE ${cortexNodeRevisions.operation} = ${CortexRevisionOperation.DELETE}
    `),
  ]);

  const found = new Set<string>();
  for (const res of sources) {
    for (const row of res.rows) {
      if (row.id) {
        found.add(row.id);
      }
    }
  }
  return found;
}

async function readNamespaceReferences(
  ids: readonly string[],
): Promise<Record<string, (string | null)[]>> {
  const patterns = ids.map((id) => `%/${id}/%`);
  const studioRows = await db
    .select({
      url: studioGenerations.url,
      settingsText: sql<string | null>`${studioGenerations.settings}::text`,
    })
    .from(studioGenerations)
    .where(
      or(
        ...patterns.flatMap((pattern) => [
          like(studioGenerations.url, pattern),
          sql`${studioGenerations.settings}::text LIKE ${pattern}`,
        ]),
      ),
    );
  const jobRows = await db
    .select({ url: v1MediaJobs.resultUrl })
    .from(v1MediaJobs)
    .where(
      or(...patterns.map((pattern) => like(v1MediaJobs.resultUrl, pattern))),
    );
  const voiceRows = await db
    .select({ url: customVoices.sampleUrl })
    .from(customVoices)
    .where(
      or(...patterns.map((pattern) => like(customVoices.sampleUrl, pattern))),
    );
  // Saved media: the Cortex file's frontmatter carries the copy's URL. A file
  // in the trash keeps its copy until the user deletes it for good.
  const cortexRows = await db
    .select({ content: cortexNodes.content })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.isDeleted, false),
        or(...patterns.map((pattern) => like(cortexNodes.content, pattern))),
      ),
    );
  const trashRows = await db
    .select({ content: cortexNodeRevisions.beforeContent })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.operation, CortexRevisionOperation.DELETE),
        or(
          ...patterns.map((pattern) =>
            like(cortexNodeRevisions.beforeContent, pattern),
          ),
        ),
      ),
    );
  return {
    "studio-result": studioRows.map((row) => row.url),
    "studio-input": studioRows.map((row) => row.settingsText),
    "api-result": jobRows.map((row) => row.url),
    "voice-sample": voiceRows.map((row) => row.url),
    "cortex-file": cortexRows.map((row) => row.content),
    "cortex-trash": trashRows.map((row) => row.content),
  };
}

/** Lowercase ids that still have references from a stored record. */
export async function findReferencedNamespaces(
  ids: readonly string[],
): Promise<Set<string>> {
  if (ids.length === 0) {
    return new Set();
  }
  const sources = await readNamespaceReferences(ids);
  return referencedNamespaces(
    Object.values(sources).flat(),
    new Set(ids.map((id) => id.toLowerCase())),
  );
}

/** Storage reference evidence from the records that keep a namespace alive. */
export async function findStoredNamespaceReferences(
  threadId: string,
  filename: string,
): Promise<{ namespaceReferenced: boolean; exactFileSources: string[] }> {
  const namespace = threadId.toLowerCase();
  const sources = await readNamespaceReferences([threadId]);
  const namespaceReferenced = referencedNamespaces(
    Object.values(sources).flat(),
    new Set([namespace]),
  ).has(namespace);
  const exactFileSources: string[] = [];
  if (namespaceReferenced) {
    for (const [source, values] of Object.entries(sources)) {
      const matches = values.some(
        (value) =>
          value !== null &&
          (findStorageUrls(value).some((url) => {
            const ref = parseStorageFileRef(url);
            return (
              ref?.threadId.toLowerCase() === namespace &&
              ref.filename === filename
            );
          }) ||
            // S3 public URL bases return the object path directly.
            [...value.matchAll(STORED_OBJECT_PATH)].some(
              ([, thread, name]) =>
                thread?.toLowerCase() === namespace && name === filename,
            )),
      );
      if (matches) {
        exactFileSources.push(source);
      }
    }
  }
  return { namespaceReferenced, exactFileSources };
}
