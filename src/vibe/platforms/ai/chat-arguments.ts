/* eslint-disable i18next/no-literal-string */
import "server-only";

import { eq } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { AUDIO_CONCAT_ALIAS } from "../../agent/audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "../../agent/audio-trim/constants";
import { chatThreads } from "../../agent/chat/db";
import {
  chatMediaNameFromReference,
  chatMediaNames,
  DIRECT_CHAT_MEDIA_GUIDANCE,
  isChatMediaName,
} from "../../agent/chat/storage/chat-media-names";
import { mediaUrlSchema } from "../../agent/chat/storage/storage-url";
import { CORTEX_SAVE_MEDIA_ALIAS } from "../../agent/cortex/constants";
import { DESCRIBE_AUDIO_ALIAS } from "../../agent/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../agent/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../agent/describe-video/constants";
import { IMAGE_AUDIO_VIDEO_ALIAS } from "../../agent/image-audio-video/constants";
import { IMAGE_CONCAT_ALIAS } from "../../agent/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../agent/image-crop/constants";
import { IMAGE_GEN_ALIAS } from "../../agent/image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../agent/image-upscale/constants";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "../../agent/run-code/constants";
import { VOICE_UPLOAD_ALIAS } from "../../agent/text-to-speech/voices/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "../../agent/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../agent/video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../agent/video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "../../agent/video-frame/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/video-generation/constants";
import { VIDEO_TRIM_ALIAS } from "../../agent/video-trim/constants";
import { AGENT_VIEW_IMAGE_ALIAS } from "../../agent/view-image/constants";
import type { WidgetData } from "../../core/utils/json";

type MediaKind = "image" | "audio" | "video";
type Fields = Record<string, WidgetData>;

export interface ChatMediaFile {
  /** Portable storage path, the exact value a media field takes. */
  path: string;
  /** Name the file was uploaded or generated under. */
  name: string;
  mimeType: string;
  noteLinks?: readonly string[];
  originalName?: string;
  shortName?: true;
}

interface SourceField {
  field: string;
  kind: MediaKind;
  /** False: the tool also works without this file, so it is never filled in. */
  required: boolean;
}

const source = (
  field: string,
  kind: MediaKind,
  required = true,
): SourceField => ({ field, kind, required });

/** The files each of these tools works on, one per field. */
const SOURCE_FIELDS: Readonly<Record<string, readonly SourceField[]>> = {
  [AGENT_VIEW_IMAGE_ALIAS]: [source("url", "image")],
  [IMAGE_AUDIO_VIDEO_ALIAS]: [
    source("imageUrl", "image"),
    source("audioUrl", "audio"),
  ],
  [DESCRIBE_IMAGE_ALIAS]: [source("fileUrl", "image")],
  [DESCRIBE_AUDIO_ALIAS]: [source("fileUrl", "audio")],
  [DESCRIBE_VIDEO_ALIAS]: [source("fileUrl", "video")],
  [IMAGE_CROP_ALIAS]: [source("inputMediaUrl", "image")],
  [UPSCALE_IMAGE_ALIAS]: [source("inputMediaUrl", "image")],
  [AUDIO_TRIM_ALIAS]: [source("inputAudioUrl", "audio")],
  [VIDEO_TRIM_ALIAS]: [source("inputVideoUrl", "video")],
  [VIDEO_FRAME_ALIAS]: [source("videoUrl", "video")],
  [VIDEO_AUDIO_EXTRACT_ALIAS]: [source("inputVideoUrl", "video")],
  // A merge whose audio step failed must not take another track by itself.
  [VIDEO_AUDIO_MUX_ALIAS]: [
    source("inputVideoUrl", "video", false),
    source("audioUrl", "audio", false),
  ],
  [IMAGE_GEN_ALIAS]: [source("inputMediaUrl", "image", false)],
  [VOICE_UPLOAD_ALIAS]: [source("fileUrl", "audio", false)],
};

const LIST_SOURCE_FIELDS: Readonly<Record<string, SourceField>> = {
  [IMAGE_CONCAT_ALIAS]: source("imageUrls", "image"),
  [VIDEO_CONCAT_ALIAS]: source("videoUrls", "video"),
  [AUDIO_CONCAT_ALIAS]: source("audioUrls", "audio"),
};

const FILES_NAMED = 5;

/** Only media arguments are eligible for transfer to a connected tool. */
export function chatMediaFields(toolName: string): readonly string[] {
  if (toolName === VIDEO_GEN_ALIAS) {
    return ["frameReferences"];
  }
  if (Object.hasOwn(LIST_SOURCE_FIELDS, toolName)) {
    const list = LIST_SOURCE_FIELDS[toolName];
    return list ? [list.field] : [];
  }
  return Object.hasOwn(SOURCE_FIELDS, toolName)
    ? (SOURCE_FIELDS[toolName] ?? []).map(({ field }) => field)
    : [];
}

function isFields(value: WidgetData): value is Fields {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function isMissing(value: WidgetData): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "")
  );
}

/** Reserved for documentation (RFC 2606): no file is ever served there. */
const PLACEHOLDER_LINK =
  /^https?:\/\/(?:[\w-]+\.)*example\.(?:com|net|org)(?:[/:?#]|$)/i;

/**
 * A text no media tool can open: a file name, a made-up label, or a link of a
 * place that does not exist here ("attachment://cat.png", "sandbox:/mnt/...",
 * and example.com, sent 27 times by one model from 2026-12-13 to 12-24, half
 * of them in chats that held the real picture).
 */
function isBareName(value: WidgetData): value is string {
  return (
    typeof value === "string" &&
    value.trim() !== "" &&
    (chatMediaNameFromReference(value) !== undefined ||
      !mediaUrlSchema.safeParse(value).success ||
      /^(?!https?:|data:)[a-z][a-z\d+.-]*:/i.test(value.trim()) ||
      PLACEHOLDER_LINK.test(value.trim()))
  );
}

const MARKDOWN_LINK = /^!?\[[^\]]*\]\(\s*<?([^\s<>()]+)>?\s*\)$/;
const WRAPPED_LINK =
  /^(?:`([^`\r\n]+)`|<([^<>\r\n]+)>|"([^"\r\n]+)"|'([^'\r\n]+)')$/;

/** Remove formatting around one valid media reference before resolving it. */
export function normalizeChatMediaLink(value: WidgetData): WidgetData {
  if (typeof value !== "string") {
    return value;
  }
  const trimmed = value.trim();
  const wrapped = WRAPPED_LINK.exec(trimmed);
  const link =
    MARKDOWN_LINK.exec(trimmed)?.[1] ??
    wrapped?.slice(1).find((part) => part !== undefined) ??
    trimmed;
  return link !== value &&
    (mediaUrlSchema.safeParse(link).success ||
      isChatMediaName(link) ||
      /^cortex:[a-f0-9-]{36}$/i.test(link))
    ? link
    : value;
}

function fileNamed(
  name: string,
  files: readonly ChatMediaFile[],
): string | undefined {
  const wanted = name.trim().split("/").at(-1)?.toLowerCase();
  if (!wanted) {
    return undefined;
  }
  const exact = files.find((file) => file.name === wanted);
  if (exact || isChatMediaName(wanted)) {
    return exact?.path;
  }
  const matches = files.filter(
    (file) =>
      file.noteLinks?.includes(name.trim()) ||
      file.originalName?.toLowerCase() === wanted ||
      file.path.toLowerCase().endsWith(`/${wanted}`),
  );
  return matches.length === 1 ? matches[0]?.path : undefined;
}

export interface ChatMediaIssue {
  field: string;
  message: string;
  /** An optional file the chat does not hold: other rules about it say nothing. */
  noFile?: boolean;
}

function filesHint(kind: MediaKind, files: readonly ChatMediaFile[]): string {
  if (files.length === 0) {
    return `This chat holds no ${kind} file. Ask the user to upload it or to send a public link; never make one up.`;
  }
  const shown = files
    .slice(0, FILES_NAMED)
    .map((file) => (file.shortName ? file.name : `${file.path} (${file.name})`))
    .join(", ");
  return `The ${kind} files of this chat, newest first: ${shown}. Pass the name of the one the user means as is.`;
}

/**
 * Fill in a media file the model left out or named without its link, when the
 * chat leaves only one reading: a required source with exactly one file of
 * its type in the chat, or a name that is one stored file's name. Everything
 * else is refused with the chat's real files, never guessed (prod 2026-12-26:
 * describe_image without fileUrl 18 times, generate_image with a bare file
 * name 22 times; the refusal named no file the next call could use).
 */
export async function resolveChatMedia(
  toolName: string,
  input: WidgetData,
  listFiles: () => Promise<readonly ChatMediaFile[]>,
): Promise<{
  input: WidgetData;
  issues: ChatMediaIssue[];
}> {
  if (!isFields(input)) {
    return { input, issues: [] };
  }
  if (toolName === CORTEX_SAVE_MEDIA_ALIAS) {
    const reference = normalizeChatMediaLink(input["source"]);
    const shortName =
      typeof reference === "string"
        ? (chatMediaNameFromReference(reference) ??
          reference.replace(/^\/uploads\//, ""))
        : "";
    if (!shortName || shortName.includes("/")) {
      return { input, issues: [] };
    }
    const files = await listFiles();
    const path = fileNamed(shortName, files);
    if (!path && !isChatMediaName(shortName)) {
      return { input, issues: [] };
    }
    return path
      ? { input: { ...input, source: path }, issues: [] }
      : {
          input,
          issues: [
            {
              field: "source",
              message: files.length
                ? `Available chat media: ${files
                    .slice(0, FILES_NAMED)
                    .map(({ name }) => name)
                    .join(", ")}. ${DIRECT_CHAT_MEDIA_GUIDANCE}`
                : "This chat has no available media.",
            },
          ],
        };
  }
  const ofKind = async (kind: MediaKind): Promise<ChatMediaFile[]> =>
    (await listFiles()).filter((file) => file.mimeType.startsWith(`${kind}/`));

  let filled = input;
  const issues: ChatMediaIssue[] = [];
  const sources = Object.hasOwn(SOURCE_FIELDS, toolName)
    ? (SOURCE_FIELDS[toolName] ?? [])
    : [];
  for (const { field, kind, required } of sources) {
    const value = normalizeChatMediaLink(input[field]);
    if (value !== input[field]) {
      filled = { ...filled, [field]: value };
    }
    const missing = isMissing(value);
    if (missing ? !required : !isBareName(value)) {
      continue;
    }
    const files = await ofKind(kind);
    const found =
      typeof value === "string" && !missing
        ? fileNamed(value, files)
        : files.length === 1
          ? files[0]?.path
          : undefined;
    if (found) {
      filled = { ...filled, [field]: found };
    } else {
      const alone =
        toolName === IMAGE_GEN_ALIAS
          ? ` For a new picture from the prompt alone, leave ${field} out.`
          : "";
      const pendingResult =
        typeof value === "string" && /^\[.*\bresult\b.*\]$/i.test(value.trim())
          ? ` ${DIRECT_CHAT_MEDIA_GUIDANCE}`
          : "";
      issues.push({
        field,
        message: `${filesHint(kind, files)}${alone}${pendingResult}`,
        ...(files.length === 0 && !required && { noFile: true }),
      });
    }
  }
  if (sources.length > 0) {
    return { input: filled, issues };
  }

  const listSource = Object.hasOwn(LIST_SOURCE_FIELDS, toolName)
    ? LIST_SOURCE_FIELDS[toolName]
    : undefined;
  if (listSource) {
    const { field, kind } = listSource;
    const entries = input[field];
    if (!Array.isArray(entries)) {
      return { input, issues };
    }
    const normalized = entries.map(normalizeChatMediaLink);
    const files = normalized.some(isBareName) ? await ofKind(kind) : [];
    const resolved = normalized.map((entry) =>
      isBareName(entry) ? (fileNamed(entry, files) ?? entry) : entry,
    );
    return {
      input: { ...input, [field]: resolved },
      issues: resolved.some(isBareName)
        ? [{ field, message: filesHint(kind, files) }]
        : [],
    };
  }

  if (
    (toolName === RUN_CODE_ALIAS || toolName === RUN_CODE_KEBAB_ALIAS) &&
    Array.isArray(input["files"])
  ) {
    const requested = input["files"].filter(
      (value): value is string =>
        typeof value === "string" && isChatMediaName(value),
    );
    if (requested.length > 0) {
      const files = await listFiles();
      const names = new Set(files.map((file) => file.name));
      const unknown = requested.filter((name) => !names.has(name));
      if (unknown.length > 0) {
        return {
          input,
          issues: [
            {
              field: "files",
              message:
                files.length > 0
                  ? `Available chat media: ${files
                      .slice(0, FILES_NAMED)
                      .map((file) => file.name)
                      .join(", ")}.`
                  : "This chat has no available media.",
            },
          ],
        };
      }
    }
  }

  const sent = input["frameReferences"];
  if (toolName !== VIDEO_GEN_ALIAS || !Array.isArray(sent)) {
    return { input, issues: [] };
  }
  const frames = sent.map((frame) => {
    const url = isFields(frame)
      ? normalizeChatMediaLink(frame["url"])
      : undefined;
    return isFields(frame) && url !== frame["url"] ? { ...frame, url } : frame;
  });
  const isBareFrame = (frame: WidgetData): frame is Fields =>
    isFields(frame) && isBareName(frame["url"]);
  if (!frames.some(isBareFrame)) {
    return {
      input: frames.some((frame, index) => frame !== sent[index])
        ? { ...input, frameReferences: frames }
        : input,
      issues: [],
    };
  }
  // A reference may be a picture or a clip.
  const files = [...(await ofKind("image")), ...(await ofKind("video"))];
  const resolved = frames.map((frame) => {
    const url = isBareFrame(frame) ? frame["url"] : undefined;
    const found = typeof url === "string" ? fileNamed(url, files) : undefined;
    return found && isFields(frame) ? { ...frame, url: found } : frame;
  });
  return {
    input: { ...input, frameReferences: resolved },
    issues: resolved.some(isBareFrame)
      ? [
          {
            field: "frameReferences",
            message: `${filesHint("image", files)}${files.length === 0 ? " If the video model accepts a prompt alone, leave frameReferences out for a new video." : ""}`,
          },
        ]
      : [],
  };
}

/** The call without references to files the chat does not hold. */
export function withoutAbsentFiles(
  input: WidgetData,
  issues: readonly ChatMediaIssue[],
): WidgetData {
  const absent = issues.filter(({ noFile }) => noFile);
  return absent.length === 0 || !isFields(input)
    ? input
    : Object.fromEntries(
        Object.entries(input).filter(
          ([key]) => !absent.some(({ field }) => field === key),
        ),
      );
}

const savedChatSchema = z.object({
  threadId: z.uuid(),
  rootFolderId: z.string().optional(),
});

/**
 * A field the tool does not have, sent empty, says nothing: glm-5.3 looked a
 * tool up with an empty `input` next to its name, kimi-k3 closed an edit with
 * a stray `"replace>": null` (prod 63yZ97QX, 60jeNC5m, kgIhoHIb, nmGe8XGs).
 * An empty list or text stays and is refused: "no tools" can be a limit the
 * model set, and silently ignoring it would do more than it asked for.
 */
export function withoutEmptyUnknownFields(
  knownFields: () => readonly string[] | undefined,
  input: WidgetData,
): WidgetData {
  if (!isFields(input)) {
    return input;
  }
  const empty = Object.entries(input).filter(
    ([, value]) =>
      value === null || (isFields(value) && Object.keys(value).length === 0),
  );
  const known = empty.length > 0 ? knownFields() : undefined;
  const dropped = new Set(
    known
      ? empty.map(([key]) => key).filter((key) => !known.includes(key))
      : [],
  );
  return dropped.size === 0
    ? input
    : Object.fromEntries(
        Object.entries(input).filter(([key]) => !dropped.has(key)),
      );
}

/**
 * The folder of a saved chat follows from its id, so a call that names only
 * the chat is complete (prod 2026-12-24 5uHa3nv9). Whether the caller may
 * read that chat stays the tool's own check.
 */
export async function withChatFolder(
  requiredFields: () => readonly string[],
  input: WidgetData,
): Promise<WidgetData> {
  if (!isFields(input)) {
    return input;
  }
  const chat = savedChatSchema.safeParse(input).data;
  if (
    !chat ||
    chat.rootFolderId !== undefined ||
    !requiredFields().includes("rootFolderId")
  ) {
    return input;
  }
  const [thread] = await db
    .select({ rootFolderId: chatThreads.rootFolderId })
    .from(chatThreads)
    .where(eq(chatThreads.id, chat.threadId))
    .limit(1);
  return thread ? { ...input, rootFolderId: thread.rootFolderId } : input;
}

/** The caller's own files of the chat this turn runs in. */
export function chatMediaLister(context: {
  user: JwtPayloadType;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
}): () => Promise<readonly ChatMediaFile[]> {
  return async () => {
    const { threadId } = context.toolExecutionContext;
    if (!threadId) {
      return [];
    }
    const names = chatMediaNames(context.toolExecutionContext);
    if (names) {
      return names.files().map((file) => ({ ...file, shortName: true }));
    }
    try {
      const { ChatFileRepository } =
        await import("../../agent/chat/threads/files/[threadId]/[filename]/repository");
      return await ChatFileRepository.ownFilesIn(
        threadId,
        context.user,
        context.logger,
      );
    } catch (error) {
      context.logger.error("Chat files for a tool call", parseError(error));
      return [];
    }
  };
}
