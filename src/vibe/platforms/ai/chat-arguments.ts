/* eslint-disable i18next/no-literal-string */
import "server-only";

import { eq } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { chatThreads } from "../../agent/chat/db";
import {
  chatMediaNameFromReference,
  chatMediaNames,
  chatMediaNamesIn,
  DIRECT_CHAT_MEDIA_GUIDANCE,
  isChatMediaName,
  isMediaNameOfPath,
  LATEST_CHAT_MEDIA,
  onlyChatMediaName,
} from "../../agent/chat/storage/chat-media-names";
import { mediaUrlSchema } from "../../agent/chat/storage/storage-url";
import {
  THREAD_MESSAGE_SEARCH_TOOL,
  THREAD_MESSAGES_ALIAS,
} from "../../agent/chat/threads/[threadId]/messages/constants";
import { cortexReadUrlPath } from "../../agent/cortex/_shared/document-download";
import { linkedFileId } from "../../agent/cortex/_shared/file-link";
import { CORTEX_ROOTS } from "../../agent/cortex/_shared/roots";
import { CORTEX_SAVE_MEDIA_ALIAS } from "../../agent/cortex/constants";
import { AUDIO_CONCAT_ALIAS } from "../../agent/media/audio-concat/constants";
import { AUDIO_TRIM_ALIAS } from "../../agent/media/audio-trim/constants";
import { DESCRIBE_AUDIO_ALIAS } from "../../agent/media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../agent/media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../agent/media/describe-video/constants";
import { IMAGE_AUDIO_VIDEO_ALIAS } from "../../agent/media/image-audio-video/constants";
import { IMAGE_CONCAT_ALIAS } from "../../agent/media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../agent/media/image-crop/constants";
import { IMAGE_GEN_ALIAS } from "../../agent/media/image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../agent/media/image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../../agent/media/music-generation/constants";
import { VOICE_UPLOAD_ALIAS } from "../../agent/media/text-to-speech/voices/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "../../agent/media/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../agent/media/video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../agent/media/video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "../../agent/media/video-frame/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/media/video-generation/constants";
import { VIDEO_TRIM_ALIAS } from "../../agent/media/video-trim/constants";
import { VIDEO_UPSCALE_ALIAS } from "../../agent/media/video-upscale/pricing";
import { AGENT_VIEW_IMAGE_ALIAS } from "../../agent/media/view-image/constants";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "../../agent/tools/run-code/constants";
import type { EndpointMeta } from "../../core/definition/endpoints-meta";
import { coreEnv } from "../../core/env";
import type { WidgetData } from "../../core/utils/json";
import { annotatedToolField } from "./tool-arguments";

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
  /** False: a listing named the file, so it is never "the latest" one. */
  sharedHere?: boolean;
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
  [VIDEO_UPSCALE_ALIAS]: [source("inputVideoUrl", "video")],
  [VIDEO_FRAME_ALIAS]: [source("videoUrl", "video")],
  [VIDEO_AUDIO_EXTRACT_ALIAS]: [source("inputVideoUrl", "video")],
  // A merge whose audio step failed must not take another track by itself.
  [VIDEO_AUDIO_MUX_ALIAS]: [
    source("inputVideoUrl", "video", false),
    source("audioUrl", "audio", false),
  ],
  [IMAGE_GEN_ALIAS]: [source("inputMediaUrl", "image", false)],
  [MUSIC_GEN_ALIAS]: [source("inputMediaUrl", "audio", false)],
  [VOICE_UPLOAD_ALIAS]: [source("fileUrl", "audio", false)],
};

/** `least`: the fewest files the tool joins, as in its definition. */
const LIST_SOURCE_FIELDS: Readonly<
  Record<string, SourceField & { least: 1 | 2 }>
> = {
  [IMAGE_CONCAT_ALIAS]: { ...source("imageUrls", "image"), least: 2 },
  [VIDEO_CONCAT_ALIAS]: { ...source("videoUrls", "video"), least: 1 },
  [AUDIO_CONCAT_ALIAS]: { ...source("audioUrls", "audio"), least: 2 },
};

const FILES_NAMED = 5;

const A_FILE: Readonly<Record<MediaKind, string>> = {
  image: "a picture",
  audio: "an audio file",
  video: "a video",
};

/** Tools whose call can point at a file of the chat. */
export const CHAT_MEDIA_TOOLS: ReadonlySet<string> = new Set([
  ...Object.keys(SOURCE_FIELDS),
  ...Object.keys(LIST_SOURCE_FIELDS),
  VIDEO_GEN_ALIAS,
]);

export function takesChatMedia(toolName: string): boolean {
  return CHAT_MEDIA_TOOLS.has(toolName);
}

function mediaValueText(kind: MediaKind): string {
  return `the exact name of ${A_FILE[kind]} from the list "Files in this chat" or from a tool result, "${LATEST_CHAT_MEDIA}" for the newest one, a saved file's Cortex link, or a direct public link to the file itself that the user wrote. The address of a web page (TikTok, Instagram, Pinterest, a search result) is not a file: ask for the file instead`;
}

/**
 * The media fields of a tool as a chat model reads them, by field name. The
 * definition's own text serves people, CLI and MCP, where a full link is right
 * and a bare name is not; a chat gives its files short names, and both rules
 * side by side made models build "/uploads/<name>" paths (prod
 * 0XaqUIPLnedGMyjA).
 */
export function chatMediaFieldTexts(
  toolName: string,
): ReadonlyMap<string, string> {
  const texts = new Map<string, string>();
  const sources = Object.hasOwn(SOURCE_FIELDS, toolName)
    ? (SOURCE_FIELDS[toolName] ?? [])
    : [];
  for (const { field, kind, required } of sources) {
    texts.set(
      field,
      `An existing file: ${mediaValueText(kind)}. ${
        required
          ? "If there is none, ask the user for it instead of calling this tool."
          : toolName === IMAGE_GEN_ALIAS
            ? 'Leave it out for a new picture. Only for a model that uses an existing picture: "Media models set now" at the end of the conversation says whether the one in use does.'
            : toolName === MUSIC_GEN_ALIAS
              ? 'Leave it out for music from words alone. Only for a model that uses a recording: "Media models set now" at the end of the conversation says whether the one in use does.'
              : "Leave it out if there is none."
      }`,
    );
  }
  const list = Object.hasOwn(LIST_SOURCE_FIELDS, toolName)
    ? LIST_SOURCE_FIELDS[toolName]
    : undefined;
  if (list) {
    texts.set(
      list.field,
      `Always send it: ${list.least === 2 ? "two or more existing files" : "the existing files"} in the order to use them. Each entry is ${mediaValueText(list.kind)}. If files are missing, ask the user for them instead of calling this tool.`,
    );
  }
  if (toolName === VIDEO_GEN_ALIAS) {
    texts.set(
      "frameReferences",
      `Pictures that steer the video, as { url, role } objects. url is ${mediaValueText("image")}. Role "first" pins the opening frame, "last" the closing frame; "reference" or no role only guides the look. Check supportedFrameImages in the models tool. Leave it out for a video from text alone.`,
    );
  }
  return texts;
}

/**
 * A tool's examples as a chat model reads them: every file in the definitions'
 * examples is made up, and models sent those links back as their own input
 * (example.com, "/api/.../photo.png").
 */
export function withChatMediaExamples(
  toolName: string,
  examples: EndpointMeta["examples"],
): EndpointMeta["examples"] {
  if (!examples?.inputs || !takesChatMedia(toolName)) {
    return examples;
  }
  const single = Object.hasOwn(SOURCE_FIELDS, toolName)
    ? (SOURCE_FIELDS[toolName] ?? []).map(({ field }) => field)
    : [];
  return Object.hasOwn(LIST_SOURCE_FIELDS, toolName)
    ? undefined
    : {
        inputs: Object.fromEntries(
          Object.entries(examples.inputs).map(([name, input]) => [
            name,
            Object.fromEntries(
              Object.entries(input).map(([field, value]) => [
                field,
                single.includes(field)
                  ? LATEST_CHAT_MEDIA
                  : field === "frameReferences" && Array.isArray(value)
                    ? value.map((frame) =>
                        isFields(frame)
                          ? { ...frame, url: LATEST_CHAT_MEDIA }
                          : frame,
                      )
                    : value,
              ]),
            ),
          ]),
        ),
      };
}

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

function unquotedMediaReference(value: string): string | undefined {
  return WRAPPED_LINK.exec(value)
    ?.slice(1)
    .find((part) => part !== undefined);
}

/** A bracketed value left in place of a media link. */
export function isChatMediaPlaceholder(value: WidgetData): boolean {
  return typeof value === "string" && /^\[[^\]\n]+\]$/u.test(value.trim());
}

function mediaPlaceholderHint(field: string): string {
  return ` Replace the bracketed placeholder in ${field} with an exact file name or link. If you need a result from another tool, wait for that result first.`;
}

/** Remove formatting around one valid media reference before resolving it. */
export function normalizeChatMediaLink(value: WidgetData): WidgetData {
  if (typeof value !== "string") {
    return value;
  }
  const trimmed = value.trim();
  const link =
    MARKDOWN_LINK.exec(trimmed)?.[1] ??
    unquotedMediaReference(trimmed) ??
    trimmed;
  // The label of an attachment copied whole still names one file.
  const labelled = /^\[.*\]/.test(trimmed)
    ? onlyChatMediaName(trimmed)
    : undefined;
  if (labelled) {
    return labelled;
  }
  return link !== value &&
    (mediaUrlSchema.safeParse(link).success ||
      isChatMediaName(link) ||
      /^cortex:[a-f0-9-]{36}$/i.test(link))
    ? link
    : value;
}

/** "latest", also the way a model writes it out ("latest image"). */
const LATEST_REFERENCE = new RegExp(
  `^(?:the )?${LATEST_CHAT_MEDIA}(?:[ _-](image|picture|photo|video|clip|audio|file))?$`,
  "i",
);

const LATEST_REFERENCE_KINDS: ReadonlyMap<string, MediaKind> = new Map([
  ["image", "image"],
  ["picture", "image"],
  ["photo", "image"],
  ["video", "video"],
  ["clip", "video"],
  ["audio", "audio"],
]);

function fileNamed(
  name: string,
  files: readonly ChatMediaFile[],
): string | undefined {
  const latest = LATEST_REFERENCE.exec(name.trim());
  if (latest) {
    const kind = LATEST_REFERENCE_KINDS.get(latest[1]?.toLowerCase() ?? "");
    return files.find(
      (file) =>
        file.sharedHere !== false &&
        (!kind || file.mimeType.startsWith(`${kind}/`)),
    )?.path;
  }
  const reference = name.trim();
  const wanted = reference.split("/").at(-1)?.toLowerCase();
  if (!wanted) {
    return undefined;
  }
  const exact = files.find(
    (file) => file.name === wanted || isMediaNameOfPath(wanted, file.path),
  );
  if (exact) {
    return exact.path;
  }
  // The two words and eight digits say which file it is: a model that slips in
  // the 24 digits or writes another ending still means it (prod ZjgyP7YV).
  const start = /^[a-z]+-[a-z]+-[0-9a-f]{8}/.exec(wanted)?.[0];
  const sameStart = start
    ? files.filter((file) => file.name.startsWith(start))
    : [];
  if (sameStart.length === 1 || isChatMediaName(wanted)) {
    return sameStart.length === 1 ? sameStart[0]?.path : undefined;
  }
  // The attachment label uses JSON quoting for original filenames.
  const quotedName = reference.startsWith('"')
    ? reference.toLowerCase()
    : undefined;
  const unquotedName = unquotedMediaReference(reference)?.toLowerCase();
  const matches = files.filter((file) => {
    const originalName = file.originalName?.toLowerCase();
    return (
      file.noteLinks?.includes(reference) ||
      originalName === wanted ||
      (quotedName !== undefined &&
        JSON.stringify(originalName) === quotedName) ||
      (unquotedName !== undefined &&
        (file.name.toLowerCase() === unquotedName ||
          originalName === unquotedName)) ||
      file.path.toLowerCase().endsWith(`/${wanted}`)
    );
  });
  return matches.length === 1 ? matches[0]?.path : undefined;
}

export interface ChatMediaIssue {
  field: string;
  message: string;
  /** An optional file the chat does not hold: other rules about it say nothing. */
  noFile?: boolean;
}

function filesHint(
  kind: MediaKind | "image or video",
  files: readonly ChatMediaFile[],
): string {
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
 * Says that the sent name does not exist. A refusal that only listed the files
 * got the same made-up name again (prod FOfRQ-4I, EhLzeJ_j 2026-12-31).
 */
function unknownNameHint(
  kind: MediaKind | "image or video",
  field: string,
  files: readonly ChatMediaFile[],
): string {
  return files.length === 0
    ? ""
    : `No ${kind} file here has the name in ${field}. `;
}

/** A file of the person's Cortex, by path, download link or note link. */
function namesCortexFile(value: WidgetData): boolean {
  const reference = normalizeChatMediaLink(
    isFields(value) ? value["url"] : value,
  );
  if (typeof reference !== "string") {
    return false;
  }
  return (
    linkedFileId(reference) !== null ||
    cortexReadUrlPath(reference, coreEnv.NEXT_PUBLIC_APP_URL) !== null ||
    CORTEX_ROOTS.some((root) => reference.startsWith(`${root}/`))
  );
}

/** Lists the chat's files; `named` are names the call holds, from any chat. */
type ChatFileLister = (
  named?: readonly string[],
) => Promise<readonly ChatMediaFile[]>;

/** "clip.mp4": a file name alone, not a link, an id or a path. */
const FILE_NAME = /^[^/:]+\.[a-z0-9]{2,5}$/i;

/** Longer texts are inline bytes, never a name or a link. */
const LONGEST_REFERENCE = 2000;

function mediaNamesOf(value: WidgetData): string[] {
  if (typeof value === "string") {
    return value.length <= LONGEST_REFERENCE ? chatMediaNamesIn(value) : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(mediaNamesOf);
  }
  return isFields(value) ? mediaNamesOf(value["url"]) : [];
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
  lister: ChatFileLister,
  /** chatHasCortex of the turn: without it no Cortex file is opened. */
  hasCortex = true,
): Promise<{
  input: WidgetData;
  issues: ChatMediaIssue[];
}> {
  if (!isFields(input)) {
    return { input, issues: [] };
  }
  const cortexFields = hasCortex
    ? []
    : chatMediaFields(toolName).filter((field) =>
        [input[field]].flat().some(namesCortexFile),
      );
  if (cortexFields.length > 0) {
    return {
      input,
      issues: cortexFields.map((field) => ({
        field,
        message: `This chat has no Cortex, so ${field} cannot be a Cortex file. ${DIRECT_CHAT_MEDIA_GUIDANCE}`,
      })),
    };
  }
  const listFiles = (): Promise<readonly ChatMediaFile[]> =>
    lister(
      [...chatMediaFields(toolName), "source", "files"].flatMap((field) =>
        mediaNamesOf(input[field]),
      ),
    );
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
    // Nothing else opens a bare file name, so the handler could only say "not
    // found" and got the same name again (4 times, prod 2027-01-02 kFSV7ruu).
    if (!path && !isChatMediaName(shortName) && !FILE_NAME.test(shortName)) {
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
                ? `No file here has the name in source. Available chat media: ${files
                    .slice(0, FILES_NAMED)
                    .map(({ name }) => name)
                    .join(", ")}. ${DIRECT_CHAT_MEDIA_GUIDANCE}`
                : "This chat has no file to save, and a file whose tool call failed does not exist. Make it first or ask the user to upload it; never make up a name.",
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
      const placeholder = isChatMediaPlaceholder(value)
        ? `${mediaPlaceholderHint(field)} ${DIRECT_CHAT_MEDIA_GUIDANCE}`
        : "";
      issues.push({
        field,
        message: `${missing || placeholder ? "" : unknownNameHint(kind, field, files)}${filesHint(kind, files)}${alone}${placeholder}`,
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
    const { field, kind, least } = listSource;
    const entries = input[field];
    const given = isMissing(entries)
      ? 0
      : Array.isArray(entries)
        ? entries.length
        : undefined;
    if (given !== undefined && given < least) {
      // Without the chat's files in the answer the next call was as empty as
      // the first (prod 2026-12-27 o-rSQSjK, Zrn86p5K, XfHSECQk: three
      // concat_image calls in one turn with no, no and one picture).
      const files = await ofKind(kind);
      return {
        input,
        issues: [
          {
            field,
            message: `${toolName} joins ${least === 2 ? "two or more files" : "files"} and this call named ${given === 0 ? "none" : "one"}. ${filesHint(kind, files)}${
              files.length === 1 && least === 2
                ? " That is one file; ask the user for another."
                : ""
            }`,
          },
        ],
      };
    }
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
        ? [
            {
              field,
              message: `${
                files.length === 0
                  ? ""
                  : `No ${kind} file has the name of entry ${resolved
                      .flatMap((entry, index) =>
                        isBareName(entry) ? [String(index + 1)] : [],
                      )
                      .join(", ")} in ${field}. `
              }${filesHint(kind, files)}`,
            },
          ]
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
  // Opening and closing frames take images only. Guides can also use clips.
  // An unqualified "latest" still prefers images, as the schema describes.
  const chatFiles = await listFiles();
  const images = chatFiles.filter((file) => file.mimeType.startsWith("image/"));
  const files = [
    ...images,
    ...chatFiles.filter((file) => file.mimeType.startsWith("video/")),
  ];
  const unresolvedKinds = new Map<"image" | "image or video", boolean>();
  const resolved = frames.map((frame) => {
    if (!isBareFrame(frame) || typeof frame["url"] !== "string") {
      return frame;
    }
    const bookend = frame["role"] === "first" || frame["role"] === "last";
    const found = fileNamed(frame["url"], bookend ? images : files);
    if (found) {
      return { ...frame, url: found };
    }
    const kind = bookend ? "image" : "image or video";
    const placeholder = isChatMediaPlaceholder(frame["url"]);
    unresolvedKinds.set(
      kind,
      placeholder || unresolvedKinds.get(kind) === true,
    );
    return frame;
  });
  return {
    input: { ...input, frameReferences: resolved },
    issues: [...unresolvedKinds].map(([kind, placeholder]) => {
      const candidates = kind === "image" ? images : files;
      return {
        field: "frameReferences",
        message: `${placeholder ? "" : unknownNameHint(kind, "frameReferences[].url", candidates)}${filesHint(kind, candidates)}${placeholder ? mediaPlaceholderHint("frameReferences[].url") : ""}${candidates.length === 0 ? " If the video model accepts a prompt alone, leave frameReferences out for a new video." : ""}`,
      };
    }),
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
 * An empty annotation beside an actual, declared argument adds no instruction
 * (DeepSeek sent aspectRatio_note: "" beside aspectRatio, prod efLshwn8), nor
 * does an empty second or plural one (query2: "" beside query, urls: "" beside
 * url, prod I0cQevpi, LMnxsNR_).
 * Keep nonblank notes, declared fields, and other unknown keys for validation.
 */
export function withoutBlankFieldAnnotations(
  knownFields: () => readonly string[],
  input: WidgetData,
): WidgetData {
  if (!isFields(input)) {
    return input;
  }
  let known: readonly string[] | undefined;
  const removed = Object.entries(input).flatMap(([key, value]) => {
    if (typeof value !== "string" || value.trim() !== "") {
      return [];
    }
    const field =
      annotatedToolField(key) ?? /^(.*[a-z])(?:_?[2-9]|s)$/i.exec(key)?.[1];
    if (!field || !Object.hasOwn(input, field) || input[field] === undefined) {
      return [];
    }
    known ??= knownFields();
    return known.includes(field) && !known.includes(key) ? [key] : [];
  });
  return removed.length === 0
    ? input
    : Object.fromEntries(
        Object.entries(input).filter(([key]) => !removed.includes(key)),
      );
}

/**
 * A field the tool does not have, sent empty or as "auto", asks for nothing:
 * glm-5.3 looked a tool up with an empty `input` next to its name, kimi-k3
 * closed an edit with a stray `"replace>": null`, and deepseek carried
 * web-search's `provider: "auto"` into a thread search (prod 63yZ97QX,
 * 60jeNC5m, kgIhoHIb, nmGe8XGs, MZER3y0C).
 * An empty list or text stays and is refused: "no tools" can be a limit the
 * model set, and silently ignoring it would do more than it asked for.
 */
export function withoutUnsetUnknownFields(
  knownFields: () => readonly string[] | undefined,
  input: WidgetData,
): WidgetData {
  if (!isFields(input)) {
    return input;
  }
  const unset = Object.entries(input).filter(
    ([, value]) =>
      value === null ||
      value === "auto" ||
      (isFields(value) && Object.keys(value).length === 0),
  );
  const known = unset.length > 0 ? knownFields() : undefined;
  const dropped = new Set(
    known
      ? unset.map(([key]) => key).filter((key) => !known.includes(key))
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

/** The tools that read the messages of one chat. */
const CHAT_MESSAGE_TOOLS: readonly string[] = [
  THREAD_MESSAGES_ALIAS,
  THREAD_MESSAGE_SEARCH_TOOL,
];

/** Reading or searching messages without naming a chat means the current one
 * (prod V_2jtbhl, OMpngO7p: thread-messages { limit } in its own chat). */
export function withCurrentChat(
  toolName: string,
  input: WidgetData,
  threadId: string | undefined,
): WidgetData {
  return CHAT_MESSAGE_TOOLS.includes(toolName) &&
    threadId &&
    isFields(input) &&
    (input["threadId"] ?? "") === ""
    ? { ...input, threadId }
    : input;
}

/** The caller's own files of the chat this turn runs in. */
export function chatMediaLister(context: {
  user: JwtPayloadType;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
}): ChatFileLister {
  return async (named = []) => {
    const { threadId } = context.toolExecutionContext;
    if (!threadId) {
      return [];
    }
    const names = chatMediaNames(context.toolExecutionContext);
    if (names) {
      await names.recall(named);
      return names.files().map((file) => ({
        ...file,
        shortName: true,
        sharedHere: file.sharedHere === true,
      }));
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
