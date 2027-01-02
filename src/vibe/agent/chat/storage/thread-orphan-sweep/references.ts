/**
 * Thread-less storage namespaces that a Studio generation, a /v1 media job,
 * a cloned voice's reference clip or a Cortex file (media kept with
 * cortex-save-media) still points into. Shared by the orphan sweep (never
 * deletes them) and the thread file route (still serves them after their
 * thread row is gone).
 */

import "server-only";

import { and, eq, like, or, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { v1MediaJobs } from "@/v1/db";

import { cortexNodeRevisions, cortexNodes } from "../../../cortex/db";
import { studioGenerations } from "../../../media/media-studio/db";
import { customVoices } from "../../../media/text-to-speech/voices/db";
import { chatMessages } from "../../db";
import { ChatMessageRole } from "../../enum";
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
 * result/settings URL, a /v1 result URL, a voice clip or a Cortex file: live,
 * in the trash or an earlier version that can be restored.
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
  // Saved media: the Cortex file's frontmatter carries the copy's URL. The
  // trash and every earlier version keep theirs as long as the version is kept.
  const cortexRows = await db
    .select({ content: cortexNodes.content })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.isDeleted, false),
        or(...patterns.map((pattern) => like(cortexNodes.content, pattern))),
      ),
    );
  const versionRows = await db
    .select({ content: cortexNodeRevisions.beforeContent })
    .from(cortexNodeRevisions)
    .where(
      or(
        ...patterns.map((pattern) =>
          like(cortexNodeRevisions.beforeContent, pattern),
        ),
      ),
    );
  return {
    "studio-result": studioRows.map((row) => row.url),
    "studio-input": studioRows.map((row) => row.settingsText),
    "api-result": jobRows.map((row) => row.url),
    "voice-sample": voiceRows.map((row) => row.url),
    "cortex-file": cortexRows.map((row) => row.content),
    "cortex-version": versionRows.map((row) => row.content),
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

/** Where a chat names a file, the strongest proof that it was stored first. */
const FILE_MENTIONS = [
  "attachment",
  "generated-media",
  "tool-result",
  "tool-argument",
  "answer-text",
  "person-text",
] as const;

/**
 * Who named a file that its chat does not have. An attachment, generated media
 * or a tool result means that a stored file is gone; only the text of an answer
 * means that the model wrote the link itself. A tool result names its tool.
 */
export async function findChatFileMention(
  threadId: string,
  filename: string,
): Promise<
  (typeof FILE_MENTIONS)[number] | `tool-result:${string}` | "nowhere"
> {
  const names = (text: SQL): SQL<boolean> =>
    sql<boolean>`coalesce(bool_or(position(${filename} in ${text}) > 0), false)`;
  const { metadata, content, role } = chatMessages;
  const [found] = await db
    .select({
      attachment: names(sql`${metadata}->>'attachments'`),
      "generated-media": names(sql`${metadata}->>'generatedMedia'`),
      "tool-result": names(sql`${metadata}->'toolCall'->>'result'`),
      resultTool: sql<
        string | null
      >`min(${metadata}->'toolCall'->>'toolName') filter (where position(${filename} in ${metadata}->'toolCall'->>'result') > 0)`,
      "tool-argument": names(sql`${metadata}->'toolCall'->>'args'`),
      "answer-text": names(
        sql`case when ${role} = ${ChatMessageRole.ASSISTANT} then ${content} end`,
      ),
      "person-text": names(
        sql`case when ${role} = ${ChatMessageRole.USER} then ${content} end`,
      ),
    })
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId));
  const mention = FILE_MENTIONS.find((candidate) => found?.[candidate]);
  return mention === "tool-result" && found?.resultTool
    ? `tool-result:${found.resultTool}`
    : (mention ?? "nowhere");
}

/** Whether any message of a chat shows the stored file with this path. */
export async function chatNamesFile(
  threadId: string,
  path: string,
): Promise<boolean> {
  const { metadata, content } = chatMessages;
  const [found] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        or(
          sql`position(${path} in ${content}) > 0`,
          sql`position(${path} in ${metadata}::text) > 0`,
        ),
      ),
    )
    .limit(1);
  return found !== undefined;
}
