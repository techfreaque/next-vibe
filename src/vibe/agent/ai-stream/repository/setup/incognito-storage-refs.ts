/**
 * Incognito history is client-supplied. The context builder reads every
 * storage file it references (attachments, generated media, media in tool
 * results) straight from the storage adapter, so a forged history could name
 * another user's file and have its bytes handed to the model. Before the
 * history is used, every storage reference the caller may not read is
 * removed. Foreign or unavailable files clear the tool result. Confirmed
 * missing files can be removed while keeping the rest of the result.
 */

import { createHash } from "node:crypto";

import type { ChatMessage } from "next-vibe/agent/chat/db";
import { parseStorageFileRef } from "next-vibe/agent/chat/storage/storage-url";
import {
  checkStorageFileAccess,
  parseStorageUrl,
} from "next-vibe/agent/chat/storage/url-utils";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { attachmentStorageKeyTag } from "next-vibe/logger/attachment-target";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

type StorageRef = { threadId: string; fileId: string };
/** Why a file is not where the history says it is. */
type MissingFileState =
  | "deleted"
  | "under-another-chat"
  | "owner-index-present"
  | "unknown"
  | "lookup-failed";
type ExplainMissing = (
  file: { threadId: string; filename: string },
  user: JwtPayloadType,
) => Promise<MissingFileState>;

/** Files explained per row: enough to name the cause, few extra queries. */
const EXPLAINED_FILES = 5;

async function explainMissingFile(
  file: { threadId: string; filename: string },
  user: JwtPayloadType,
): Promise<MissingFileState> {
  try {
    const [
      { db },
      { wasFileDeleted },
      { findDeletedThreadNamespaces },
      { findOwnedStoredFile },
    ] = await Promise.all([
      import("next-vibe/database"),
      import("next-vibe/agent/chat/storage/storage-purge/file-deletion"),
      import("next-vibe/agent/chat/storage/storage-purge/thread-deletion"),
      import("next-vibe/agent/chat/storage/owner-index/index-store"),
    ]);
    if (
      (await findDeletedThreadNamespaces(db, [file.threadId])).size > 0 ||
      (await wasFileDeleted(db, file))
    ) {
      return "deleted";
    }
    const owned = await findOwnedStoredFile(file.filename, {
      userId: user.isPublic ? null : user.id,
      leadId: user.leadId ?? null,
    });
    if (!owned) {
      return "unknown";
    }
    return owned.threadId === file.threadId
      ? "owner-index-present"
      : "under-another-chat";
  } catch {
    return "lookup-failed";
  }
}
type ToolCallMetadata = NonNullable<
  NonNullable<ChatMessage["metadata"]>["toolCall"]
>;
type PrunedToolPatch = { id: string; toolCall: ToolCallMetadata };
type SyncPrunedToolMessages = (
  threadId: string,
  patches: readonly PrunedToolPatch[],
  user: JwtPayloadType,
  logger: EndpointLogger,
) => Promise<void> | void;

type HistoryAttachment = NonNullable<
  NonNullable<ChatMessage["metadata"]>["attachments"]
>[number];
type MissingAttachmentPatch = {
  id: string;
  attachments: HistoryAttachment[];
};
type SyncMissingAttachments = (
  threadId: string,
  patches: readonly MissingAttachmentPatch[],
  user: JwtPayloadType,
  logger: EndpointLogger,
) => Promise<void> | void;

async function emitMissingIncognitoAttachments(
  threadId: string,
  patches: readonly MissingAttachmentPatch[],
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<void> {
  const { createMessagesGetEmitter } =
    await import("next-vibe/agent/chat/threads/[threadId]/messages/emitter");
  createMessagesGetEmitter(logger, user, {
    threadId,
    rootFolderId: DefaultFolderId.INCOGNITO,
  })("incognito-attachments-unavailable", {
    responseData: {
      messages: patches.map(({ id, attachments }) => ({
        id,
        metadata: { attachments },
      })),
    },
  });
}

async function emitPrunedIncognitoToolMessages(
  threadId: string,
  patches: readonly PrunedToolPatch[],
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const { createMessagesGetEmitter } =
      await import("next-vibe/agent/chat/threads/[threadId]/messages/emitter");
    createMessagesGetEmitter(logger, user, {
      threadId,
      rootFolderId: DefaultFolderId.INCOGNITO,
    })("tool-result-updated", {
      responseData: {
        messages: patches.map(({ id, toolCall }) => ({
          id,
          metadata: { toolCall },
        })),
      },
    });
  } catch {
    // Best-effort client cleanup; the sanitized in-memory history still applies.
  }
}
type AccessVerdict =
  | Awaited<ReturnType<typeof checkStorageFileAccess>>
  | "storage-metadata-unavailable";
type AccessCheck = (
  ref: StorageRef,
  user: JwtPayloadType,
) => Promise<AccessVerdict>;
/** Where in a history message a removed reference sat. */
type RefSource = "attachment" | "generatedMedia" | "toolResult";

const MEDIA_RESULT_KEYS = new Set(["file", "imageUrl", "videoUrl", "audioUrl"]);
const TOOL_HELP_NAMES = new Set([
  "tool-help",
  "help",
  "h",
  "ai-tools",
  "tools:list",
  "list",
  "ls",
  "vibe_help_tool_GET",
]);

function resolveToolNames(toolCall: ToolCallMetadata): {
  diagnosticName: string | null;
  effectiveName: string | null;
} {
  const outer = toolCall.toolName?.trim() || null;
  if (!outer) {
    return { diagnosticName: null, effectiveName: null };
  }
  if (
    outer === "execute-tool" &&
    toolCall.args &&
    typeof toolCall.args === "object" &&
    !Array.isArray(toolCall.args) &&
    !(toolCall.args instanceof Date)
  ) {
    const innerRaw = toolCall.args.toolName;
    if (typeof innerRaw === "string" && innerRaw.trim().length > 0) {
      const inner = innerRaw.trim();
      return {
        diagnosticName: `execute-tool:${inner}`,
        effectiveName: inner,
      };
    }
  }
  return { diagnosticName: outer, effectiveName: outer };
}

/**
 * True when a tool result has the shape `tool-output.ts` actually reads
 * storage bytes from (`ContentResponse` or a media result carrying
 * `file` / `imageUrl` / `videoUrl` / `audioUrl`, directly or under `result`).
 */
function hasLoadableMediaShape(result: WidgetData): boolean {
  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    result instanceof Date
  ) {
    return false;
  }
  if ("isContentResponse" in result && Array.isArray(result.content)) {
    return true;
  }
  for (const key of MEDIA_RESULT_KEYS) {
    if (key in result) {
      return true;
    }
  }
  if (
    "result" in result &&
    result.result &&
    typeof result.result === "object" &&
    !Array.isArray(result.result) &&
    !(result.result instanceof Date)
  ) {
    for (const key of MEDIA_RESULT_KEYS) {
      if (key in result.result) {
        return true;
      }
    }
  }
  return false;
}

/**
 * `tool-help` returns endpoint documentation & synthetic example URLs
 * (`/threads/files/7d3c1e6a-.../a.png`). Those are schema docs, never real
 * storage objects — skip scanning them unless the result carries a media-load
 * shape that `tool-output.ts` would actually fetch (prod 2026-12-14 02:26,
 * `YWPFvbbzywVREyNx`: 16 fake doc URLs from `execute-tool:tool-help`).
 */
function isReadOnlySchemaDiscoveryResult(
  toolCall: ToolCallMetadata,
  result: WidgetData,
): boolean {
  const { effectiveName } = resolveToolNames(toolCall);
  return (
    effectiveName !== null &&
    TOOL_HELP_NAMES.has(effectiveName) &&
    !hasLoadableMediaShape(result)
  );
}

/** Every storage reference among the string leaves of a tool result. */
function collectStorageRefs(
  value: WidgetData,
  out: { ref: StorageRef; url: string }[],
): void {
  if (typeof value === "string") {
    const ref = parseStorageUrl(value);
    if (ref) {
      out.push({ ref, url: value });
    }
  } else if (Array.isArray(value)) {
    for (const item of value) {
      collectStorageRefs(item, out);
    }
  } else if (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !(value instanceof Date)
  ) {
    for (const item of Object.values(value)) {
      collectStorageRefs(item, out);
    }
  }
}

function removeMissingResultRefs(
  value: WidgetData,
  missing: ReadonlySet<string>,
): WidgetData {
  if (typeof value === "string") {
    const ref = parseStorageUrl(value);
    return ref && missing.has(`${ref.threadId}/${ref.fileId}`) ? null : value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => removeMissingResultRefs(item, missing));
  }
  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        removeMissingResultRefs(item, missing),
      ]),
    );
  }
  return value;
}

export async function restrictIncognitoHistoryStorage(
  history: ChatMessage[],
  user: JwtPayloadType,
  logger: EndpointLogger,
  canRead: AccessCheck = (ref, caller) =>
    checkStorageFileAccess(ref, caller, { strict: true }),
  syncPrunedToolMessages: SyncPrunedToolMessages = emitPrunedIncognitoToolMessages,
  explainMissing: ExplainMissing = explainMissingFile,
  syncMissingAttachments: SyncMissingAttachments = emitMissingIncognitoAttachments,
): Promise<ChatMessage[]> {
  const verdicts = new Map<string, Promise<AccessVerdict>>();
  // Per refused reference: why (file gone vs owned by someone else) and where.
  // A file purged after retention and a forged foreign reference are different
  // findings (prod 9832eb12 12-11: "removed 1 of 50" could not tell them apart).
  const refusals = new Map<
    string,
    { verdict: Exclude<AccessVerdict, "allowed">; sources: Set<RefSource> }
  >();
  const check = (ref: StorageRef): Promise<AccessVerdict> => {
    const key = `${ref.threadId}/${ref.fileId}`;
    const known = verdicts.get(key);
    if (known) {
      return known;
    }
    // Keep unavailable metadata fail-closed and distinguish it from a file
    // the adapter confirmed is gone. Storage errors can contain object keys.
    const verdict = canRead(ref, user).catch(
      (): AccessVerdict => "storage-metadata-unavailable",
    );
    verdicts.set(key, verdict);
    return verdict;
  };
  const recordAccess = async (
    ref: StorageRef,
    source: RefSource,
  ): Promise<AccessVerdict> => {
    const verdict = await check(ref);
    if (verdict === "allowed") {
      return verdict;
    }
    const key = `${ref.threadId}/${ref.fileId}`;
    const refusal = refusals.get(key);
    if (refusal) {
      refusal.sources.add(source);
    } else {
      refusals.set(key, { verdict, sources: new Set([source]) });
    }
    return verdict;
  };

  // Missing files by storage key, for the row that has to explain them.
  const missingFilesByKey = new Map<
    string,
    { threadId: string; filename: string; ofThisChat: boolean }
  >();
  const noteMissingFile = (url: string, message: ChatMessage): void => {
    const file = parseStorageFileRef(url);
    if (file) {
      missingFilesByKey.set(`${file.threadId}/${file.filename}`, {
        threadId: file.threadId,
        filename: file.filename,
        ofThisChat:
          file.threadId.toLowerCase() === message.threadId.toLowerCase(),
      });
    }
  };

  let removed = 0;
  let preservedToolResults = 0;
  const affectedToolNames = new Set<string>();
  let oldestMissingCreatedAtMs: number | undefined;
  const prunedToolMessagesByThread = new Map<string, PrunedToolPatch[]>();
  const missingAttachmentsByThread = new Map<
    string,
    MissingAttachmentPatch[]
  >();
  const noteMissingMessageAge = (
    createdAt: Date | string | undefined,
  ): void => {
    if (!createdAt) {
      return;
    }
    const ms =
      createdAt instanceof Date ? createdAt.getTime() : Date.parse(createdAt);
    if (!Number.isFinite(ms)) {
      return;
    }
    if (
      oldestMissingCreatedAtMs === undefined ||
      ms < oldestMissingCreatedAtMs
    ) {
      oldestMissingCreatedAtMs = ms;
    }
  };
  const result: ChatMessage[] = [];
  for (const message of history) {
    const metadata = message.metadata;
    if (!metadata) {
      result.push(message);
      continue;
    }

    let messageHasMissingRef = false;
    const confirmedMissing: MissingAttachmentPatch["attachments"] = [];
    const attachments = metadata.attachments
      ? (
          await Promise.all(
            metadata.attachments.map(async (attachment) => {
              if (attachment.unavailable) {
                return null;
              }
              const ref = attachment.url
                ? parseStorageUrl(attachment.url)
                : null;
              if (!ref) {
                return attachment;
              }
              const verdict = await recordAccess(ref, "attachment");
              if (verdict === "storage-metadata-missing") {
                messageHasMissingRef = true;
                noteMissingFile(attachment.url, message);
                if (attachment.data) {
                  removed += 1;
                  return { ...attachment, url: "" };
                }
                confirmedMissing.push({ ...attachment, unavailable: true });
              }
              return verdict === "allowed" ? attachment : null;
            }),
          )
        ).filter((attachment) => attachment !== null)
      : undefined;
    if (confirmedMissing.length && message.id && message.threadId) {
      const patches = missingAttachmentsByThread.get(message.threadId) ?? [];
      patches.push({ id: message.id, attachments: confirmedMissing });
      missingAttachmentsByThread.set(message.threadId, patches);
    }
    let keepMedia = true;
    const generatedMediaRef = metadata.generatedMedia?.url
      ? parseStorageUrl(metadata.generatedMedia.url)
      : null;
    if (generatedMediaRef) {
      const verdict = await recordAccess(generatedMediaRef, "generatedMedia");
      if (verdict === "storage-metadata-missing") {
        messageHasMissingRef = true;
        if (metadata.generatedMedia?.url) {
          noteMissingFile(metadata.generatedMedia.url, message);
        }
      }
      keepMedia = verdict === "allowed";
    }

    let toolCall = metadata.toolCall;
    if (
      toolCall?.result !== undefined &&
      !isReadOnlySchemaDiscoveryResult(toolCall, toolCall.result)
    ) {
      const refs: { ref: StorageRef; url: string }[] = [];
      collectStorageRefs(toolCall.result, refs);
      const access = await Promise.all(
        refs.map(async ({ ref, url }) => ({
          ref,
          url,
          verdict: await recordAccess(ref, "toolResult"),
        })),
      );
      const refused = access.filter(({ verdict }) => verdict !== "allowed");
      if (refused.length > 0) {
        const { diagnosticName } = resolveToolNames(toolCall);
        if (diagnosticName) {
          affectedToolNames.add(diagnosticName);
        }
        const allMissing = refused.every(
          ({ verdict }) => verdict === "storage-metadata-missing",
        );
        for (const { verdict, url } of refused) {
          if (verdict === "storage-metadata-missing") {
            messageHasMissingRef = true;
            noteMissingFile(url, message);
          }
        }
        const missing = new Set(
          refused.map(({ ref }) => `${ref.threadId}/${ref.fileId}`),
        );
        toolCall = {
          ...toolCall,
          result: allMissing
            ? (removeMissingResultRefs(toolCall.result, missing) ?? undefined)
            : undefined,
        };
        if (toolCall.result !== undefined) {
          preservedToolResults += 1;
        }
        if (allMissing && message.threadId && message.id) {
          const patches =
            prunedToolMessagesByThread.get(message.threadId) ?? [];
          patches.push({ id: message.id, toolCall });
          prunedToolMessagesByThread.set(message.threadId, patches);
        }
        removed += 1;
      }
    }
    if (messageHasMissingRef) {
      noteMissingMessageAge(message.createdAt);
    }

    const droppedAttachments =
      (metadata.attachments?.length ?? 0) - (attachments?.length ?? 0);
    removed += droppedAttachments + (keepMedia ? 0 : 1);
    if (
      droppedAttachments === 0 &&
      !messageHasMissingRef &&
      keepMedia &&
      toolCall === metadata.toolCall
    ) {
      result.push(message);
      continue;
    }
    result.push({
      ...message,
      metadata: {
        ...metadata,
        attachments,
        generatedMedia: keepMedia ? metadata.generatedMedia : undefined,
        toolCall,
      },
    });
  }

  if (refusals.size > 0) {
    const refused = [...refusals.values()];
    const filesOf = (verdict: Exclude<AccessVerdict, "allowed">): number =>
      refused.filter((refusal) => refusal.verdict === verdict).length;
    const deniedFiles = filesOf("storage-access-denied");
    const missingFiles = filesOf("storage-metadata-missing");
    const unavailableFiles = filesOf("storage-metadata-unavailable");
    // Correlate repeat submissions without logging any storage keys.
    const missingSetTag = missingFiles
      ? createHash("sha256")
          .update(
            JSON.stringify(
              [...refusals]
                .filter(
                  ([, refusal]) =>
                    refusal.verdict === "storage-metadata-missing",
                )
                .map(([key]) => key)
                .toSorted(),
            ),
          )
          .digest("base64url")
          .slice(0, 16)
      : undefined;
    let syncedClientToolResults = 0;
    for (const [threadId, patches] of prunedToolMessagesByThread) {
      await syncPrunedToolMessages(threadId, patches, user, logger);
      syncedClientToolResults += patches.length;
    }
    for (const [threadId, patches] of missingAttachmentsByThread) {
      try {
        await syncMissingAttachments(threadId, patches, user, logger);
      } catch {
        logger.error("[Setup] Could not sync missing incognito attachments", {
          affectedMessages: patches.length,
        });
      }
    }
    // Deleted by the person, looked up in the wrong chat, or really lost: the
    // row of 2026-12-23 (YWPFvbbzywVREyNx: a file gone minutes after the send)
    // could not tell. No storage key is logged.
    const missingAttachments = await Promise.all(
      [...missingFilesByKey.values()]
        .slice(0, EXPLAINED_FILES)
        .map(async ({ threadId, filename, ofThisChat }) => {
          const file = { threadId, filename };
          const [state, targetTag] = await Promise.all([
            explainMissing(file, user),
            attachmentStorageKeyTag(file),
          ]);
          return {
            extension: /\.[a-z0-9]{1,8}$/iu.exec(filename)?.[0] ?? null,
            ofThisChat,
            state,
            targetTag,
          };
        }),
    );
    const toolNames = [...affectedToolNames].toSorted();
    const oldestMissingMessageAgeHours =
      missingFiles > 0 && oldestMissingCreatedAtMs !== undefined
        ? Math.max(
            0,
            Math.round(
              ((Date.now() - oldestMissingCreatedAtMs) / 3_600_000) * 10,
            ) / 10,
          )
        : undefined;
    const refusalDetail = {
      removed,
      historyLength: history.length,
      deniedFiles,
      missingFiles,
      unavailableFiles,
      ...(missingSetTag && { missingSetTag }),
      ...(missingAttachments.length > 0 && { missingAttachments }),
      ...(preservedToolResults > 0 && { preservedToolResults }),
      ...(syncedClientToolResults > 0 && { syncedClientToolResults }),
      ...(toolNames.length > 0 && { toolNames }),
      ...(oldestMissingMessageAgeHours !== undefined && {
        oldestMissingMessageAgeHours,
      }),
      sources: [
        ...new Set(refused.flatMap((refusal) => [...refusal.sources])),
      ].toSorted(),
      callerIsPublic: user.isPublic,
    };
    if (unavailableFiles > 0) {
      logger.error(
        "[Setup] Could not verify storage references in incognito history",
        { refusalDetail },
      );
    }
    if (deniedFiles > 0) {
      logger.warn(
        "[Setup] Removed storage references the caller may not read from incognito history",
        { refusalDetail },
      );
    } else if (missingFiles > 0) {
      const allDeletedByOwner =
        missingAttachments.length === missingFiles &&
        missingAttachments.every(({ state }) => state === "deleted");
      if (allDeletedByOwner) {
        logger.info(OperationalOutcome.INCOGNITO_DELETED_FILES_DROPPED, {
          refusalDetail,
        });
      } else {
        logger.warn(
          "[Setup] Removed references to storage files that no longer exist from incognito history",
          { refusalDetail },
        );
      }
    }
  }
  return result;
}
