import "server-only";

import type { JSONValue } from "ai";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { base64MediaHeader } from "next-vibe/core/utils/base64-media-header";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  bareFileType,
  inlineFilePlaceholder,
  inlineMediaType,
  replaceInlineFiles,
} from "./inline-media";
import {
  buildStorageFilePath,
  documentationMediaUrl,
  findStorageUrls,
  parseStorageFileRef,
  replaceStorageUrls,
} from "./storage-url";

const COLORS_AND_TEXTURES = [
  "amber",
  "aqua",
  "azure",
  "beige",
  "black",
  "blue",
  "bright",
  "bronze",
  "brown",
  "chalk",
  "clear",
  "cobalt",
  "copper",
  "coral",
  "cream",
  "crisp",
  "cyan",
  "dark",
  "denim",
  "dusk",
  "ebony",
  "fawn",
  "flax",
  "gloss",
  "gold",
  "gray",
  "green",
  "hazel",
  "indigo",
  "ink",
  "ivory",
  "jade",
  "lilac",
  "linen",
  "lime",
  "matte",
  "mint",
  "navy",
  "ochre",
  "olive",
  "onyx",
  "opal",
  "orange",
  "pearl",
  "pink",
  "plum",
  "purple",
  "red",
  "rose",
  "ruby",
  "rust",
  "sable",
  "sand",
  "sepia",
  "silk",
  "silver",
  "slate",
  "snow",
  "steel",
  "tan",
  "teal",
  "umber",
  "violet",
  "white",
];

const ANIMALS = [
  "ant",
  "badger",
  "bat",
  "bear",
  "bee",
  "bison",
  "boar",
  "cat",
  "clam",
  "cod",
  "crab",
  "crane",
  "crow",
  "deer",
  "dingo",
  "dove",
  "duck",
  "elk",
  "finch",
  "fox",
  "frog",
  "gecko",
  "goat",
  "goose",
  "gull",
  "hare",
  "hawk",
  "heron",
  "horse",
  "ibis",
  "koala",
  "lark",
  "lemur",
  "lion",
  "lynx",
  "mole",
  "moose",
  "moth",
  "mouse",
  "newt",
  "orca",
  "otter",
  "owl",
  "panda",
  "perch",
  "pike",
  "pony",
  "puma",
  "quail",
  "raven",
  "robin",
  "seal",
  "shark",
  "skunk",
  "sloth",
  "snail",
  "swan",
  "tiger",
  "toad",
  "trout",
  "whale",
  "wolf",
  "wren",
  "yak",
];

type ChatMediaFile = {
  path: string;
  name: string;
  mimeType: string;
  noteLinks?: string[];
  originalName?: string;
  /** The user attached it or a tool made it here; a listing only names files. */
  sharedHere?: true;
};

/** Result fields that hold the one file a tool made. */
const MADE_FILE_FIELD = /^(?:image|video|audio)Url$/;

/** Heading of the list a chat's media fields choose from (ChatMediaNames.modelNote). */
const CHAT_FILES_HEADING = "Files in this chat";

/** What a media field takes for the newest file of its type. */
export const LATEST_CHAT_MEDIA = "latest";

/** Files named in one note; older ones stay usable by the name shown at their message. */
const NOTE_FILES = 12;

export const DIRECT_CHAT_MEDIA_GUIDANCE = `A media argument takes a file that exists: a name copied from the list "${CHAT_FILES_HEADING}" at the end of the conversation or from a tool result, "${LATEST_CHAT_MEDIA}" for the newest file of that type, or a public link the user wrote. Use the bare name, including its extension. If the list is empty and the user wrote no link, ask for the file in your reply and call no media tool that needs one. Save to Cortex when the user asks to keep a copy there. For a saved picture, copy mediaUrl into the next media call. Wait for each result before using it. In your reply, show an image with Markdown using the bare media name as the destination. For a named download in your reply, use [Download](media-name.webp?download=descriptive-name) with the actual media name and URL-encode the requested filename.`;

const CHAT_MEDIA_NAME = /\b[a-z]+-[a-z]+-[0-9a-f]{24}\.[a-z0-9]+\b/g;

const MEDIA_EXTENSIONS =
  /\.(?:png|jpe?g|gif|webp|avif|svg|bmp|heic|heif|tiff?|ico|mp3|wav|ogg|oga|opus|m4a|aac|flac|weba|mp4|webm|mov|m4v|mkv)$/i;

export function isChatMediaName(value: string): boolean {
  return (
    value.match(CHAT_MEDIA_NAME)?.[0] === value &&
    mediaExtension(value) !== undefined
  );
}

export function chatMediaNameFromReference(value: string): string | undefined {
  const name = value.split(/[?#]/, 1)[0]?.split("/").at(-1);
  return name && isChatMediaName(name) ? name : undefined;
}

function mediaExtension(url: string): string | undefined {
  return MEDIA_EXTENSIONS.exec(
    url.split(/[?#]/, 1)[0] ?? "",
  )?.[0]?.toLowerCase();
}

function attachmentExtension(filename: string, mimeType: string): string {
  return (
    mediaExtension(filename) ??
    mediaExtension(`file.${mimeType.split("/")[1]}`) ??
    ".jpg"
  );
}

/** The one chat file a text names, e.g. a copied "[Attachment 2 of 2, image: <name>]". */
export function onlyChatMediaName(value: string): string | undefined {
  const names = new Set(value.match(CHAT_MEDIA_NAME));
  const [name] = names;
  return names.size === 1 && name && isChatMediaName(name) ? name : undefined;
}

/**
 * The user's own name for a file as one short quoted part of its label, so
 * "edit beach.png" finds it. A generated storage name says nothing to anyone.
 */
export function uploadedAs(filename: string | undefined): string {
  return !filename || /^[0-9a-f]{8}-[0-9a-f-]{27}\.\w+$/i.test(filename)
    ? ""
    : `, uploaded as ${JSON.stringify(filename.slice(0, 120))}`;
}

/**
 * The name follows from the file alone, so every turn, branch and connected
 * instance gives the same file the same name.
 */
function mediaNameFor(identity: string, extension: string): string {
  // Include the identity in every name so a collision in the word pair
  // cannot change the name when a different branch or history is loaded.
  const fingerprint = new Bun.CryptoHasher("sha256")
    .update(identity)
    .digest("hex")
    .slice(0, 24);
  const wordIndex = Number.parseInt(fingerprint.slice(0, 3), 16);
  const color = COLORS_AND_TEXTURES[wordIndex & 63];
  const animal = ANIMALS[wordIndex >>> 6];
  return `${color}-${animal}-${fingerprint}${extension}`;
}

/** The short file names a text holds. */
export function chatMediaNamesIn(text: string): string[] {
  return [...new Set(text.match(CHAT_MEDIA_NAME))];
}

/**
 * `text` with each short name written as the link `stored` holds for the same
 * file: a note keeps links and the model reads names, so the text it copies
 * for an edit differs from the note in exactly these places.
 */
export function withStoredLinks(text: string, stored: string): string {
  const names = chatMediaNamesIn(text);
  if (names.length === 0) {
    return text;
  }
  const links = findStorageUrls(stored).flatMap((url) => {
    const ref = parseStorageFileRef(url);
    return ref
      ? [{ url, path: buildStorageFilePath(ref.threadId, ref.filename) }]
      : [];
  });
  return text.replace(
    CHAT_MEDIA_NAME,
    (name) =>
      links.find(({ path }) => isMediaNameOfPath(name, path))?.url ?? name,
  );
}

/** Whether `name` is the short name of the file stored at `path`. */
export function isMediaNameOfPath(name: string, path: string): boolean {
  const extension = mediaExtension(path) ?? mediaExtension(name);
  return extension !== undefined && mediaNameFor(path, extension) === name;
}

/**
 * Where a turn found a link to a chat file. A missing file is reported with
 * it: a sent attachment or a finished result that is gone was lost, a link
 * that only stands in text may never have been a file (prod PPAl9MJJ996SJ9j5
 * 2026-12-27: 198 reports of one day could not tell the two apart).
 */
type MediaLinkOrigin = "attachment" | "tool-result" | "text";

export class ChatMediaNames {
  private readonly names = new Map<string, ChatMediaFile>();
  private readonly byPath = new Map<string, ChatMediaFile>();
  private readonly readable = new Map<string, Promise<string | null>>();
  private readonly missing = new Set<string>();
  private readonly unreadableAttachments = new Set<string>();

  constructor(
    private readonly user: JwtPayloadType,
    private readonly locale: CountryLanguage,
    private readonly logger: EndpointLogger,
    /** The model of this turn can call a tool that takes a chat file. */
    readonly offersMediaTools: boolean,
    /** What the media models set for this turn take (mediaModelsNote). */
    private readonly mediaModels = "",
    private readonly chatId?: string,
  ) {}

  /** Attached and made files newest first, then files a listing only named. */
  files(): ChatMediaFile[] {
    const newestFirst = [...this.names.values()].toReversed();
    return [
      ...newestFirst.filter(({ sharedHere }) => sharedHere),
      ...newestFirst.filter(({ sharedHere }) => !sharedHere),
    ];
  }

  /** Attachments the history names but this turn could not open. */
  get unreadableAttachmentCount(): number {
    return this.unreadableAttachments.size;
  }

  /** The user sent or a tool made this file now: it is the newest one. */
  private shared(file: ChatMediaFile): ChatMediaFile {
    this.names.delete(file.name);
    this.names.set(file.name, file);
    file.sharedHere = true;
    return file;
  }

  /**
   * What a media field can hold right now. It goes into the block after the
   * history that is new every turn: tool schemas and catalog stay the same, so
   * a new picture never costs the cached prompt. Without it models filled the
   * field from memory, also in chats without any file (prod 0XaqUIPLnedGMyjA).
   */
  modelNote(): string {
    return [this.offersMediaTools && this.filesNote(), this.mediaModels]
      .filter(Boolean)
      .join("\n\n");
  }

  private filesNote(): string {
    const files = this.files();
    if (files.length === 0) {
      return `[${CHAT_FILES_HEADING}: none. No picture, video or audio file is stored here, so there is nothing to edit, describe or cut yet. A file the user talks about but did not attach is not here either. If the request needs one and the user wrote no public link, ask them to attach it instead of calling a tool. A new picture needs only a prompt.]`;
    }
    const lines = files
      .slice(0, NOTE_FILES)
      .map(({ name, mimeType, ...file }) => {
        const kind = mimeType.split("/")[0];
        return `- ${name} (${kind}${uploadedAs(file.originalName)})`;
      });
    return [
      `[${CHAT_FILES_HEADING}, newest first. A media argument takes one of these names or "${LATEST_CHAT_MEDIA}" for the newest file of its type. Files your tools return while you answer count too. A file the user talks about that is not listed was not attached: ask for it.]`,
      ...lines,
    ].join("\n");
  }

  /** Where the file behind a name is stored (a link, or its own bytes). */
  pathOf(name: string): string | undefined {
    return this.names.get(name)?.path;
  }

  /**
   * Notes saved before links were kept hold names of other chats. Such a name
   * means the user's own file, wherever it was made (prod XfHSECQkybbI262a).
   */
  async recall(wanted: readonly string[]): Promise<void> {
    const unknown = wanted.filter((name) => !this.names.has(name));
    if (unknown.length === 0 || this.user.isPublic) {
      return;
    }
    try {
      const { listStoredFilesByOwner } =
        await import("./owner-index/index-store");
      const own = await listStoredFilesByOwner({
        userIds: [this.user.id],
        leadIds: [],
      });
      await Promise.all(
        own
          .map((file) => buildStorageFilePath(file.threadId, file.filename))
          .filter((path) =>
            unknown.some((name) => isMediaNameOfPath(name, path)),
          )
          .map((path) => this.link(path)),
      );
    } catch (error) {
      this.logger.error(
        "Files of the user's other chats could not be looked up",
        parseError(error),
      );
    }
  }

  hasPath(path: string): boolean {
    return this.byPath.has(path);
  }

  /** Keep a name for bytes that were already shared separately in this chat. */
  referenceSharedInlineMedia(value: WidgetData): WidgetData {
    if (typeof value === "string" && value.startsWith("data:")) {
      const file = this.byPath.get(value);
      return file?.sharedHere ? file.name : value;
    }
    if (Array.isArray(value)) {
      const entries = value.map((entry) =>
        this.referenceSharedInlineMedia(entry),
      );
      return entries.some((entry, index) => entry !== value[index])
        ? entries
        : value;
    }
    if (value && typeof value === "object" && !(value instanceof Date)) {
      const entries = Object.entries(value).map(
        ([field, entry]): [string, WidgetData] => [
          field,
          this.referenceSharedInlineMedia(entry),
        ],
      );
      return entries.some(([field, entry]) => entry !== value[field])
        ? Object.fromEntries(entries)
        : value;
    }
    return value;
  }

  private add(
    identity: string,
    extension: string,
    path: string,
    mimeType: string,
  ): ChatMediaFile {
    const existing = this.byPath.get(path);
    if (existing) {
      return existing;
    }
    const name = mediaNameFor(identity, extension);
    const file = { name, path, mimeType };
    this.names.set(name, file);
    this.byPath.set(path, file);
    return file;
  }

  async attachment(input: {
    url: string;
    filename: string;
    mimeType: string;
    data?: string;
  }): Promise<ChatMediaFile | null> {
    const file = await this.resolveAttachment(input);
    return file && this.shareAttachment(file, input.filename);
  }

  /** Resolve the name before recording when the user shared it. */
  async resolveAttachment(input: {
    url: string;
    filename: string;
    mimeType: string;
    data?: string;
  }): Promise<ChatMediaFile | null> {
    const extension = attachmentExtension(input.filename, input.mimeType);
    if (!input.url || input.url.startsWith("data:")) {
      const path = input.data
        ? `data:${input.mimeType};base64,${input.data}`
        : input.url;
      const inline = base64MediaHeader(path);
      if (!inline || !/^(?:image|video|audio)\//.test(inline.mimeType)) {
        // Incognito history can name a file whose bytes the browser dropped.
        this.unreadableAttachments.add(input.url || input.filename);
        return null;
      }
      return this.add(path, extension, path, inline.mimeType);
    }
    const file = await this.link(
      input.url,
      input.mimeType,
      mediaExtension(input.url) ?? extension,
      "attachment",
    );
    if (!file) {
      this.unreadableAttachments.add(input.url);
    }
    return file;
  }

  shareAttachment(file: ChatMediaFile, filename: string): ChatMediaFile {
    file.originalName ??= filename;
    return this.shared(file);
  }

  /** A picture, clip or sound that was made in this chat. */
  async made(url: string, mimeType?: string): Promise<ChatMediaFile | null> {
    const file = await this.link(url, mimeType, undefined, "tool-result");
    return file && this.shared(file);
  }

  async link(
    url: string,
    mimeType?: string,
    extension?: string,
    foundIn: MediaLinkOrigin = "text",
  ): Promise<ChatMediaFile | null> {
    // Only immutable stored objects and supplied bytes receive a name.
    // External links and workspace paths can show different bytes later.
    const ref = parseStorageFileRef(url);
    const suffix = extension ?? mediaExtension(url);
    if (!ref || !suffix || documentationMediaUrl(url)) {
      return null;
    }
    const original = buildStorageFilePath(ref.threadId, ref.filename);
    const path = await this.readablePath(ref, foundIn);
    if (!path) {
      return null;
    }
    const type =
      mimeType ??
      `${
        /^\.(mp4|webm|mov|m4v|mkv)$/.test(suffix)
          ? "video"
          : /^\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|weba)$/.test(suffix)
            ? "audio"
            : "image"
      }/${suffix.slice(1)}`;
    const file = this.add(path, mediaExtension(path) ?? suffix, path, type);
    this.byPath.set(original, file);
    return file;
  }

  /** One lookup per file and turn, however often the history names it. */
  private readablePath(
    ref: { threadId: string; filename: string },
    foundIn: MediaLinkOrigin,
  ): Promise<string | null> {
    const original = buildStorageFilePath(ref.threadId, ref.filename);
    const known = this.readable.get(original);
    if (known) {
      return known;
    }
    const check = this.readStorage(ref, foundIn);
    this.readable.set(original, check);
    return check;
  }

  private async readStorage(
    ref: { threadId: string; filename: string },
    foundIn: MediaLinkOrigin,
  ): Promise<string | null> {
    const { ChatFileRepository } =
      await import("../threads/files/[threadId]/[filename]/repository");
    const result = await ChatFileRepository.getFileSourceWithReason(
      ref,
      this.user,
      this.logger,
      this.locale,
      undefined,
      // A refused file of this chat belongs to a guest id the browser lost, one
      // of another chat is a link somebody pasted (prod 8OMJ1bLo47pgPtrQ).
      `chat-history-media:${foundIn}${
        !this.chatId
          ? ""
          : ref.threadId.toLowerCase() === this.chatId.toLowerCase()
            ? ":this-chat"
            : ":other-chat"
      }`,
    );
    if (result.source) {
      return buildStorageFilePath(
        result.source.threadId,
        result.source.filename,
      );
    }
    if (result.denialCode === "attachment-thread-has-no-matching-file") {
      this.missing.add(buildStorageFilePath(ref.threadId, ref.filename));
    }
    return null;
  }

  uploadHasNoStoredFile(url: string): boolean {
    return this.missing.has(url);
  }

  async modelJson(value: JSONValue, listed = false): Promise<JSONValue> {
    if (typeof value === "string") {
      return this.modelText(value);
    }
    if (Array.isArray(value)) {
      const result: JSONValue[] = [];
      for (const entry of value) {
        result.push(await this.modelJson(entry, true));
      }
      return result;
    }
    if (value !== null && typeof value === "object") {
      if (
        "mediaUrl" in value &&
        typeof value.mediaUrl === "string" &&
        "link" in value &&
        typeof value.link === "string"
      ) {
        const noteLink = /(?:^|\]\()(cortex:[a-f0-9-]{36})(?:$|\)$)/i.exec(
          value.link,
        )?.[1];
        const file = noteLink ? await this.link(value.mediaUrl) : null;
        if (file && noteLink && !file.noteLinks?.includes(noteLink)) {
          file.noteLinks = [...(file.noteLinks ?? []), noteLink];
        }
      }
      const fields: Record<string, JSONValue> = {};
      for (const [key, entry] of Object.entries(value)) {
        if (
          entry !== undefined &&
          !(
            key === "markdownLink" &&
            typeof entry === "string" &&
            findStorageUrls(entry).some(mediaExtension)
          )
        ) {
          if (
            !listed &&
            typeof entry === "string" &&
            MADE_FILE_FIELD.test(key) &&
            parseStorageFileRef(entry)
          ) {
            await this.made(entry);
          }
          Object.defineProperty(fields, key, {
            value: await this.modelJson(entry, listed),
            enumerable: true,
          });
        }
      }
      return fields;
    }
    return value;
  }

  private inlineName(uri: string, mimeType: string): string {
    return this.add(uri, attachmentExtension("", mimeType), uri, mimeType).name;
  }

  /** `typed`: the user wrote this text, so a file they pasted in it stays. */
  async modelText(value: string, typed = false): Promise<string> {
    // An incognito picture is its own bytes, and a stored call can hold them as
    // an argument: the model reads the name, never 300,000 characters.
    // Naming it does not make it the newest file.
    const inlineType = inlineMediaType(value);
    if (inlineType) {
      return this.inlineName(value, inlineType);
    }
    const bareType = typed ? undefined : bareFileType(value);
    if (bareType) {
      const uri = `data:${bareType};base64,${value}`;
      return inlineMediaType(uri)
        ? this.inlineName(uri, bareType)
        : inlineFilePlaceholder(bareType);
    }
    const rewritten = typed
      ? value
      : replaceInlineFiles(value, (uri, mimeType) =>
          inlineMediaType(uri)
            ? this.inlineName(uri, mimeType)
            : inlineFilePlaceholder(mimeType),
        );
    const urls = [...new Set(findStorageUrls(rewritten))].filter(
      (url) => mediaExtension(url) !== undefined,
    );
    // Looked up side by side: one after the other, a text with many links
    // delays the answer by the sum of all lookups.
    await Promise.all(
      urls.map(async (url) => {
        const ref = documentationMediaUrl(url)
          ? null
          : parseStorageFileRef(url);
        if (ref) {
          await this.readablePath(ref, "text");
        }
      }),
    );
    const shown = new Map<string, string>();
    for (const url of urls) {
      const example = documentationMediaUrl(url);
      const file = example ? null : await this.link(url);
      shown.set(url, example ?? file?.name ?? "[Media unavailable]");
    }
    return typed
      ? rewritten
      : replaceStorageUrls(rewritten, (url) => shown.get(url) ?? url);
  }

  async wireInput(
    input: Record<string, WidgetData>,
    fields: readonly string[],
  ): Promise<{ input: Record<string, WidgetData>; unavailable: string[] }> {
    const unavailable = new Set<string>();
    const memo = new Map<string, string>();
    let bytesLeft = MAX_UPLOAD_BYTES;
    const transfer = async (value: WidgetData): Promise<WidgetData> => {
      if (typeof value === "string") {
        const file = this.names.get(value) ?? this.byPath.get(value);
        if (!file || !parseStorageFileRef(file.path)) {
          return value;
        }
        const cached = memo.get(file.path);
        if (cached) {
          return cached;
        }
        const { resolveMediaReference } =
          await import("../../media/shared/media-generation");
        const portable = await resolveMediaReference(
          file.path,
          this.user,
          this.logger,
          this.locale,
          { caller: "connected media tool" },
        );
        if (!portable || portable.length > bytesLeft) {
          unavailable.add(file.name);
          return value;
        }
        bytesLeft -= portable.length;
        memo.set(file.path, portable);
        return portable;
      }
      if (Array.isArray(value)) {
        const mapped: WidgetData[] = [];
        for (const entry of value) {
          mapped.push(await transfer(entry));
        }
        return mapped;
      }
      if (value && typeof value === "object" && "url" in value) {
        return { ...value, url: await transfer(value.url) };
      }
      return value;
    };
    const portable = { ...input };
    for (const field of fields) {
      if (Object.hasOwn(input, field)) {
        portable[field] = await transfer(input[field]);
      }
    }
    return { input: portable, unavailable: [...unavailable] };
  }

  inlineHandoff(prompt: string): File[] {
    const mentioned = new Set(prompt.match(CHAT_MEDIA_NAME));
    return [...this.names.values()].flatMap(({ name, path }) => {
      const header = mentioned.has(name) ? base64MediaHeader(path) : null;
      return header
        ? [
            new File(
              [Buffer.from(path.slice(header.payloadOffset), "base64")],
              name,
              {
                type: header.mimeType,
              },
            ),
          ]
        : [];
    });
  }

  handoffText(value: string): string {
    return value.replace(CHAT_MEDIA_NAME, (name) => {
      const path = this.names.get(name)?.path;
      return path && !path.startsWith("data:") ? path : name;
    });
  }

  async answerText(value: string): Promise<string> {
    await this.recall(chatMediaNamesIn(value));
    return value.replace(
      /(\]\()(<[^<>\r\n]+>|[^\s<>()]+)(?=\)|[ \t]+["'])/g,
      (match: string, prefix: string, destination: string) => {
        const enclosed = destination.startsWith("<");
        const reference = enclosed ? destination.slice(1, -1) : destination;
        const name = chatMediaNameFromReference(reference);
        const path = name ? this.names.get(name)?.path : undefined;
        if (!path) {
          return match;
        }
        const suffixIndex = reference.search(/[?#]/);
        // Only stored files have an HTTP query. Adding one to inline base64
        // would change the data URL's payload.
        const suffix =
          suffixIndex >= 0 && !path.startsWith("data:")
            ? reference.slice(suffixIndex)
            : "";
        const target = `${path}${suffix}`;
        return enclosed ? `${prefix}<${target}>` : `${prefix}${target}`;
      },
    );
  }
}

const turnNames = new WeakMap<ToolExecutionContext, ChatMediaNames>();

export function startChatMediaNames(
  context: ToolExecutionContext,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  offersMediaTools = false,
  mediaModels = "",
): void {
  turnNames.set(
    context,
    new ChatMediaNames(
      user,
      locale,
      logger,
      offersMediaTools,
      mediaModels,
      context.threadId,
    ),
  );
}

/** The turn's live state block, ending with the files its media fields take. */
export function withChatFilesNote(
  trailing: string,
  context: ToolExecutionContext,
): string {
  return [trailing.trim(), chatMediaNames(context)?.modelNote()]
    .filter(Boolean)
    .join("\n\n");
}

export function chatMediaNames(
  context: ToolExecutionContext | undefined,
): ChatMediaNames | undefined {
  return context ? turnNames.get(context) : undefined;
}

export function inheritChatMediaNames(
  parent: ToolExecutionContext,
  child: ToolExecutionContext,
): void {
  const names = chatMediaNames(parent);
  if (names) {
    turnNames.set(child, names);
  }
}
