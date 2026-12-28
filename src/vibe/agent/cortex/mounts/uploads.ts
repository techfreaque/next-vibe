import "server-only";

/**
 * Uploads Virtual Mount
 * Exposes chat file attachments as a browseable folder at /uploads/<type>/<threadSlug>/<filename>.md
 * Each file renders as markdown with a download link + metadata frontmatter.
 * Organized by MIME type: images/, documents/, audio/, video/, other/
 */
import { and, eq, inArray, isNotNull, ne, type SQL, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { inlineImageDownloadName } from "../../chat/storage/inline-image";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import { basename } from "../repository";
import { newestMessagesFirst } from "./newest-first";
import type {
  LiveMountIndex,
  VirtualListEntry,
  VirtualReadResult,
} from "./resolver";
import { originChat } from "./threads";

const TYPE_FOLDERS = [
  "images",
  "documents",
  "audio",
  "video",
  "other",
] as const;
type TypeFolder = (typeof TYPE_FOLDERS)[number];

function isTypeFolder(value: string): value is TypeFolder {
  return TYPE_FOLDERS.some((folder) => folder === value);
}

/**
 * Determine the type folder for a MIME type
 */
function getMimeTypeFolder(mimeType: string): TypeFolder {
  if (mimeType.startsWith("image/")) {
    return "images";
  }
  if (mimeType.startsWith("audio/")) {
    return "audio";
  }
  if (mimeType.startsWith("video/")) {
    return "video";
  }
  if (
    mimeType.startsWith("text/") ||
    mimeType === "application/pdf" ||
    mimeType === "application/msword" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/vnd.ms-excel" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    mimeType === "application/vnd.ms-powerpoint" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
    mimeType === "application/json" ||
    mimeType === "application/xml"
  ) {
    return "documents";
  }
  return "other";
}

/**
 * Slugify a string for use as a path segment
 */
function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "")
      .slice(0, 50) || "untitled"
  );
}

/** The folder of a chat's uploads of one type. */
function uploadFolder(file: {
  mimeType: string;
  threadTitle: string;
  threadId: string;
}): string {
  return `/uploads/${getMimeTypeFolder(file.mimeType)}/${slugify(file.threadTitle)}-${file.threadId}`;
}

/**
 * The path of an upload. The listings and the search rows both use it: spelled
 * in two ways, search took every row for a file that is gone (2026-12-27).
 */
export function uploadPath(file: {
  filename: string;
  mimeType: string;
  threadTitle: string;
  threadId: string;
}): string {
  return `${uploadFolder(file)}/${slugify(file.filename)}.md`;
}

/**
 * What names an upload in its path: the chat's id and the file name. Search
 * rows written before 2026-12-27 kept the dots of the file name.
 */
export function uploadKey(path: string): string | null {
  const [, threadId, file] =
    /([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\/([^/]+?)(?:\.md)?$/i.exec(
      path,
    ) ?? [];
  return threadId && file ? `${threadId.toLowerCase()}/${slugify(file)}` : null;
}

interface AttachmentRow {
  /** Hosted or authorized download URL, when available. */
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  /** User's message text when they uploaded the file */
  messageText: string;
  threadId: string;
  threadTitle: string;
  rootFolderId: string;
  uploadedAt: Date;
  messageId: string;
  role: (typeof chatMessages.$inferSelect)["role"];
}

interface AttachmentSummary {
  url: string | null;
  filename: string | null;
  name: string | null;
  mimeType: string | null;
  type: string | null;
  size: number | null;
  hasData: boolean;
}

export type UploadLookupFailure =
  | "invalid-virtual-path"
  | "no-owned-match"
  | "attachment-without-url";

const MESSAGE_CONTEXT_LIMIT = 1000;

/** Newest messages with attachments one listing reads. */
const UPLOAD_SCAN_LIMIT = 1000;

/**
 * Load the attachment fields used by the virtual mount. Older uploads can
 * store megabytes of base64 in `data`, which the mount only checks for presence.
 */
async function loadUserAttachments(
  userId: string,
  includeMessageContext = false,
  /** Only the files of these chats. */
  threadIds?: readonly string[],
): Promise<{ attachments: AttachmentRow[]; complete: boolean }> {
  const rows = await db
    .select({
      attachments: sql<AttachmentSummary[]>`(
        /* cortex-upload-listing */ SELECT jsonb_agg(jsonb_build_object(
          'url', entry->>'url',
          'filename', entry->>'filename',
          'name', entry->>'name',
          'mimeType', entry->>'mimeType',
          'type', entry->>'type',
          'size', entry->'size',
          'hasData', COALESCE(jsonb_typeof(entry->'data') = 'string'
            AND entry->'data' <> '""'::jsonb, false)
        ) ORDER BY ordinal)
        FROM jsonb_array_elements(${chatMessages.metadata}->'attachments')
          WITH ORDINALITY AS attachment(entry, ordinal)
      )`,
      messageContext: includeMessageContext
        ? sql<
            string | null
          >`left(${chatMessages.content}, ${MESSAGE_CONTEXT_LIMIT})`
        : sql<null>`NULL`,
      messageId: chatMessages.id,
      role: chatMessages.role,
      createdAt: chatMessages.createdAt,
      threadId: chatMessages.threadId,
      threadTitle: chatThreads.title,
      rootFolderId: chatThreads.rootFolderId,
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
    .where(
      and(
        eq(chatThreads.userId, userId),
        ne(chatThreads.rootFolderId, DefaultFolderId.INCOGNITO),
        threadIds ? inArray(chatMessages.threadId, [...threadIds]) : undefined,
        isNotNull(chatMessages.metadata),
        sql`jsonb_typeof(${chatMessages.metadata}->'attachments') = 'array'`,
        sql`${chatMessages.metadata}->'attachments' <> '[]'::jsonb`,
      ),
    )
    .orderBy(newestMessagesFirst())
    .limit(UPLOAD_SCAN_LIMIT);

  const attachments: AttachmentRow[] = [];

  for (const row of rows) {
    for (const [index, att] of row.attachments.entries()) {
      // Support both url-hosted and base64-embedded attachments
      const filename = att.filename ?? att.name ?? "";
      if (!filename) {
        continue;
      }
      const url = att.url ?? "";
      // Skip attachments with neither URL nor data
      if (!url && !att.hasData) {
        continue;
      }
      const inlineName =
        !url && row.role === ChatMessageRole.USER
          ? inlineImageDownloadName(att, row.messageId, index)
          : null;
      attachments.push({
        url: inlineName ? buildStorageFilePath(row.threadId, inlineName) : url,
        filename,
        mimeType: att.mimeType ?? att.type ?? "application/octet-stream",
        size:
          typeof att.size === "number" && Number.isFinite(att.size)
            ? att.size
            : 0,
        messageText: row.messageContext ?? "",
        threadId: row.threadId,
        threadTitle: row.threadTitle ?? "Untitled",
        rootFolderId: row.rootFolderId,
        uploadedAt: row.createdAt,
        messageId: row.messageId,
        role: row.role,
      });
    }
  }

  return { attachments, complete: rows.length < UPLOAD_SCAN_LIMIT };
}

/** The content index uses the same upload records as the browser's listing. */
export async function listThreadUploads(
  userId: string,
  threadId: string,
): Promise<AttachmentRow[]> {
  const { attachments } = await loadUserAttachments(userId, false, [threadId]);
  return attachments;
}

/**
 * Read an upload file rendered as markdown.
 * Path: /uploads/<type>/<threadSlug>/<filename>.md
 */
export async function readUploadPath(
  userId: string,
  path: string,
): Promise<VirtualReadResult | null> {
  const attachment = await findUploadAttachment(userId, path, true);
  if (!attachment) {
    return null;
  }
  return renderUploadAttachment(attachment);
}

/**
 * The stored file URL behind a Cortex upload path, for tools that receive the
 * virtual path instead of the file. Models pass "/uploads/images/<thread>/
 * <file>.md" (or prefix it with the site origin) as an input image URL; prod
 * 2026-11-25: image-to-image and describe-image failed with "Error while
 * downloading https://unbottled.ai/uploads/images/...-png.md" (a 404 page).
 * null = not an upload path, or no such file for this user.
 */
export async function resolveUploadAttachmentUrl(
  userId: string,
  path: string,
  onFailure?: (reason: UploadLookupFailure) => void,
): Promise<string | null> {
  const attachment = await findUploadAttachment(userId, path, false, onFailure);
  if (!attachment) {
    return null;
  }
  if (!attachment.url) {
    onFailure?.("attachment-without-url");
    return null;
  }
  return attachment.url;
}

/**
 * Stored file URL and original name behind a Cortex upload path
 * (cortex-save-media). null = not an upload path, or no such stored file.
 */
export async function resolveUploadAttachment(
  userId: string,
  path: string,
): Promise<{ url: string; filename: string } | null> {
  const attachment = await findUploadAttachment(userId, path);
  return attachment?.url
    ? { url: attachment.url, filename: attachment.filename }
    : null;
}

async function findUploadAttachment(
  userId: string,
  path: string,
  includeMessageContext = false,
  onFailure?: (reason: UploadLookupFailure) => void,
): Promise<AttachmentRow | null> {
  const segments = path.split("/").filter(Boolean);
  // uploads / type / threadSlug / filename.md
  if (segments.length < 4) {
    onFailure?.("invalid-virtual-path");
    return null;
  }

  const typeFolder = segments[1];
  if (!isTypeFolder(typeFolder)) {
    onFailure?.("invalid-virtual-path");
    return null;
  }

  const threadSlugSegment = segments[2];
  const filenameSegment = segments[3];
  if (!threadSlugSegment || !filenameSegment) {
    onFailure?.("invalid-virtual-path");
    return null;
  }

  // Extract thread ID from slug (last part after last `-`)
  const threadIdMatch = threadSlugSegment.match(
    /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i,
  );
  if (!threadIdMatch) {
    onFailure?.("invalid-virtual-path");
    return null;
  }
  const threadId = threadIdMatch[1];

  // Load attachments for this thread
  const { attachments: allAttachments } = await loadUserAttachments(
    userId,
    includeMessageContext,
    [threadId],
  );
  const threadAttachments = allAttachments.filter(
    (a) =>
      a.threadId === threadId && getMimeTypeFolder(a.mimeType) === typeFolder,
  );

  // Find the specific file by normalized filename
  const targetFilename = filenameSegment.replace(/\.md$/, "");
  const matches = threadAttachments.filter(
    (a) =>
      a.filename === targetFilename ||
      // Cut to length, a name can end in a dash that a second pass removes.
      slugify(slugify(a.filename)) === slugify(targetFilename),
  );

  const match = matches.find((attachment) => attachment.url) ?? matches[0];
  if (!match) {
    onFailure?.("no-owned-match");
  }
  return match ?? null;
}

async function renderUploadAttachment(
  attachment: AttachmentRow,
): Promise<VirtualReadResult> {
  const { formatBytes } = await import("../_shared/format-bytes");

  const frontmatterLines = [
    "---",
    `filename: "${attachment.filename.replaceAll('"', '\\"')}"`,
    ...(attachment.url ? [`url: "${attachment.url}"`] : [`embedded: true`]),
    `mimeType: "${attachment.mimeType}"`,
    `size: "${formatBytes(attachment.size)}"`,
    `threadId: "${attachment.threadId}"`,
    `threadTitle: "${attachment.threadTitle.replaceAll('"', '\\"')}"`,
    `uploadedAt: "${attachment.uploadedAt.toISOString()}"`,
    "---",
  ];

  const downloadLine = attachment.url
    ? `**Download:** [${attachment.filename}](${attachment.url})`
    : `**Stored:** base64-embedded (no public URL)`;

  const lines = [
    frontmatterLines.join("\n"),
    "",
    `# ${attachment.filename}`,
    "",
    downloadLine,
    "",
    `| Field | Value |`,
    `| --- | --- |`,
    `| Type | \`${attachment.mimeType}\` |`,
    `| Size | ${formatBytes(attachment.size)} |`,
    `| Thread | ${attachment.threadTitle} |`,
    `| Uploaded | ${attachment.uploadedAt.toISOString().slice(0, 10)} |`,
    ...(attachment.messageText
      ? [
          "",
          "## Message Context",
          "",
          attachment.messageText.slice(0, MESSAGE_CONTEXT_LIMIT),
        ]
      : []),
  ];

  return {
    content: lines.join("\n"),
    nodeType: "file",
    updatedAt: attachment.uploadedAt.toISOString(),
    ...(attachment.url && { mediaUrl: attachment.url }),
    chat: originChat({
      id: attachment.threadId,
      title: attachment.threadTitle,
      rootFolderId: attachment.rootFolderId,
    }),
  };
}

/** Every upload of the user, newest first, in type and chat folders. */
export async function indexUploads(
  userId: string,
  threadIds?: readonly string[],
): Promise<LiveMountIndex> {
  const { attachments, complete } = await loadUserAttachments(
    userId,
    false,
    threadIds,
  );
  const now = new Date().toISOString();
  const folders: VirtualListEntry[] = TYPE_FOLDERS.map((folder) => ({
    name: folder,
    path: `/uploads/${folder}`,
    nodeType: "dir",
    size: null,
    updatedAt: now,
  }));
  const files: VirtualListEntry[] = [];
  const chats = new Set<string>();
  for (const attachment of attachments) {
    const folder = uploadFolder(attachment);
    const updatedAt = attachment.uploadedAt.toISOString();
    if (!chats.has(folder)) {
      chats.add(folder);
      folders.push({
        name: basename(folder),
        title: attachment.threadTitle,
        path: folder,
        nodeType: "dir",
        size: null,
        updatedAt,
      });
    }
    const path = uploadPath(attachment);
    files.push({
      name: basename(path),
      title: attachment.filename,
      path,
      nodeType: "file",
      size: attachment.size,
      updatedAt,
    });
  }
  return { entries: [...folders, ...files], complete };
}

/** Whether any message of the user carries an attachment. */
export function uploadExistsExpression(userId: string): SQL {
  const query = db
    .select({ found: sql`1` })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
    .where(
      and(
        eq(chatThreads.userId, userId),
        isNotNull(chatMessages.metadata),
        sql`jsonb_typeof(${chatMessages.metadata}->'attachments') = 'array'`,
        sql`${chatMessages.metadata}->'attachments' <> '[]'::jsonb`,
      ),
    )
    .limit(1);
  return sql`EXISTS (${query})`;
}
