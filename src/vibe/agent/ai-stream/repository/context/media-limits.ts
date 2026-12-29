/**
 * How many pictures and videos one request to a route may carry (catalog
 * `mediaLimits`), and which ones stay out when a chat holds more. The newest
 * go along. A picture left out is named to the model, never dropped silently.
 */

import "server-only";

import type { LanguageModelV4CallOptions } from "@ai-sdk/provider";

import { EXECUTE_TOOL_ALIAS } from "../../../../execute-tool/constants";
import { onlyChatMediaName } from "../../../chat/storage/chat-media-names";
import { findStorageUrls } from "../../../chat/storage/storage-url";
import { AGENT_VIEW_IMAGE_ALIAS } from "../../../media/view-image/constants";
import type { ModelOptionBase, RouteMediaLimits } from "../../../models/models";

type Route = Pick<
  ModelOptionBase,
  "apiProvider" | "providerModel" | "mediaLimits"
>;
type Prompt = LanguageModelV4CallOptions["prompt"];

/**
 * Picture limits a route stated in its own rejection, for a route whose
 * catalog entry has none. The rejection stays an error, so the entry gets
 * written.
 */
const announcedImageLimits = new Map<string, number>();

/** NanoGPT: "A maximum of 10 image inputs is allowed". Venice: "At most 10 image(s) may be provided". */
const ANNOUNCED_IMAGE_LIMIT =
  /\b(?:maximum of|up to|at most) (\d+) image(?:\(s\)|s)?(?: inputs?)?(?!\w)/i;

function routeKey(route: Route): string {
  return `${route.apiProvider}:${route.providerModel}`;
}

/** The picture limit a rejection names, or null when it names none. */
export function announcedImageLimit(providerErrorText: string): number | null {
  const limit = Number(ANNOUNCED_IMAGE_LIMIT.exec(providerErrorText)?.[1]);
  return Number.isInteger(limit) && limit > 0 ? limit : null;
}

/** Remembers the picture limit a route named when it rejected a request. */
export function rememberAnnouncedImageLimit(
  route: Route,
  providerErrorText: string,
): number | null {
  const limit = announcedImageLimit(providerErrorText);
  if (limit !== null) {
    const key = routeKey(route);
    announcedImageLimits.set(
      key,
      Math.min(limit, announcedImageLimits.get(key) ?? limit),
    );
  }
  return limit;
}

/** Catalog limits of a route, and what it announced since this process runs. */
export function mediaLimitsOf(route: Route): RouteMediaLimits {
  const announced = announcedImageLimits.get(routeKey(route));
  const limits = route.mediaLimits ?? {};
  return announced === undefined
    ? limits
    : { ...limits, images: Math.min(announced, limits.images ?? announced) };
}

/**
 * How many of the oldest pictures stay out. `messages` holds the size of each
 * picture in base64 characters, grouped by message, oldest first.
 *
 * Leaving out one more picture for every new one would change an old message
 * on every turn, and the provider's prompt cache with it. So once the limit
 * is passed, older pictures go until half of it is free again, and the prompt
 * stays the same until that half is used up. Pictures of the newest message
 * only stay out when they do not fit by themselves.
 */
export function picturesToLeaveOut(
  messages: readonly (readonly number[])[],
  limits: { count?: number; chars?: number },
): number {
  const count = limits.count ?? Number.POSITIVE_INFINITY;
  const chars = limits.chars ?? Number.POSITIVE_INFINITY;
  const pictures: number[] = [];
  let left = 0;
  let size = 0;
  const leaveOut = (maxCount: number, maxChars: number, end: number): void => {
    while (
      left < end &&
      (pictures.length - left > maxCount || size > maxChars)
    ) {
      size -= pictures[left];
      left++;
    }
  };
  for (const message of messages) {
    const older = pictures.length;
    pictures.push(...message);
    size += message.reduce((sum, picture) => sum + picture, 0);
    if (pictures.length - left > count || size > chars) {
      leaveOut(Math.ceil(count / 2), chars / 2, older);
      leaveOut(count, chars, pictures.length);
    }
  }
  return left;
}

/**
 * What the model reads in place of a picture that is not attached.
 * `canOpen`: the picture is named right above and the model has a tool.
 */
export function leftOutPictureText(
  canOpen: boolean,
  description?: string | null,
): string {
  const note = canOpen
    ? `[This picture is not attached: a request to this model holds a limited number of pictures, and only the newest are in it. To see this one, call ${AGENT_VIEW_IMAGE_ALIAS} with the name above.]`
    : "[This picture is not attached: a request to this model holds a limited number of pictures, and only the newest are in it. You cannot see this one. If your answer depends on it, say so and ask for it again.]";
  return description
    ? `${note}\nEarlier description of it: ${description}`
    : note;
}

/** Whether the text in front of a picture names a file a tool can open. */
export function namesStoredPicture(text: string | undefined): boolean {
  return (
    text !== undefined &&
    (onlyChatMediaName(text) !== undefined || findStorageUrls(text).length > 0)
  );
}

type UserContent = Extract<Prompt[number], { role: "user" }>["content"];
type ToolContent = Extract<Prompt[number], { role: "tool" }>["content"];
type ResultContent = Extract<
  Extract<ToolContent[number], { type: "tool-result" }>["output"],
  { type: "content" }
>["value"];
type ContentPart = UserContent[number] | ResultContent[number];

/** Base64 characters of an attached picture or video, 0 for a linked one. */
function mediaChars(part: ContentPart, kind: "image" | "video"): number | null {
  if (part.type !== "file" || !part.mediaType.toLowerCase().startsWith(kind)) {
    return null;
  }
  if (part.data.type !== "data") {
    return 0;
  }
  const { data } = part.data;
  return typeof data === "string"
    ? data.length
    : Math.ceil(data.byteLength / 3) * 4;
}

/** The content lists of one message that can hold media. */
function contentLists(message: Prompt[number]): (readonly ContentPart[])[] {
  if (message.role === "user") {
    return [message.content];
  }
  return message.role === "tool"
    ? message.content.flatMap((part) =>
        part.type === "tool-result" && part.output.type === "content"
          ? [part.output.value]
          : [],
      )
    : [];
}

/**
 * The prompt with the oldest pictures replaced by a note, so that uploads and
 * tool results together stay within the limits. The same prompt when it fits.
 */
export function limitPromptPictures(
  options: LanguageModelV4CallOptions,
  limits: RouteMediaLimits,
): LanguageModelV4CallOptions {
  const pictures: number[][] = [];
  let videoChars = 0;
  let hasVideo = false;
  for (const message of options.prompt) {
    const sizes: number[] = [];
    for (const part of contentLists(message).flat()) {
      const picture = mediaChars(part, "image");
      const video = mediaChars(part, "video");
      if (picture !== null) {
        sizes.push(picture);
      } else if (video !== null) {
        hasVideo = true;
        videoChars += video;
      }
    }
    pictures.push(sizes);
  }
  let toLeaveOut = picturesToLeaveOut(pictures, {
    count: hasVideo ? (limits.imagesWithVideo ?? limits.images) : limits.images,
    chars:
      limits.inlineChars === undefined
        ? undefined
        : Math.max(0, limits.inlineChars - videoChars),
  });
  if (toLeaveOut === 0) {
    return options;
  }
  const hasTool =
    options.tools?.some(
      ({ name }) =>
        name === AGENT_VIEW_IMAGE_ALIAS || name === EXECUTE_TOOL_ALIAS,
    ) === true;
  const note = (parts: readonly ContentPart[], index: number): string => {
    // The converter puts a picture's name or stored path right before it.
    const label = parts[index - 1];
    return leftOutPictureText(
      hasTool &&
        namesStoredPicture(label?.type === "text" ? label.text : undefined),
    );
  };
  const replaces = (part: ContentPart): boolean => {
    if (toLeaveOut === 0 || mediaChars(part, "image") === null) {
      return false;
    }
    toLeaveOut--;
    return true;
  };
  return {
    ...options,
    prompt: options.prompt.map((message): Prompt[number] => {
      if (message.role === "user") {
        return {
          ...message,
          content: message.content.map((part, index) =>
            replaces(part)
              ? { type: "text" as const, text: note(message.content, index) }
              : part,
          ),
        };
      }
      if (message.role !== "tool") {
        return message;
      }
      return {
        ...message,
        content: message.content.map((part) => {
          if (part.type !== "tool-result" || part.output.type !== "content") {
            return part;
          }
          const { value } = part.output;
          return {
            ...part,
            output: {
              ...part.output,
              value: value.map((entry, index) =>
                replaces(entry)
                  ? { type: "text" as const, text: note(value, index) }
                  : entry,
              ),
            },
          };
        }),
      };
    }),
  };
}
