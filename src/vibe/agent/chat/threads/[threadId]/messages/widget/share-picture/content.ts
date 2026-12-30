/**
 * What a picture of an answer holds: the question it answers, the answer
 * without its reasoning, and the images on both sides.
 */
import type { ChatMessage } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import {
  getToolImageUrls,
  isImageInText,
  stripThinking,
} from "../details-display";

type FileAttachment = NonNullable<
  NonNullable<ChatMessage["metadata"]>["attachments"]
>[number];

export interface PictureContent {
  question: ChatMessage | null;
  /** Images the person sent with the question: shown only when they choose to. */
  questionImages: FileAttachment[];
  /** The text, then one message for each image. */
  answer: [ChatMessage, ...ChatMessage[]];
  /** A line that was wrapped has no number of its own: then none is shown. */
  hasWrappedCode: boolean;
}

const QUESTION_MAX_LENGTH = 160;
const QUESTION_MAX_LINES = 4;

/** A long question ends visibly, never inside a letter with its marks. */
export function shortenQuestion(question: string): string {
  const lines = question
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim());
  const text = lines.slice(0, QUESTION_MAX_LINES).join("\n").trim();
  const letters = Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    ({ segment }) => segment,
  );
  if (letters.length <= QUESTION_MAX_LENGTH) {
    return lines.length > QUESTION_MAX_LINES ? `${text} […]` : text;
  }
  const start = letters.slice(0, QUESTION_MAX_LENGTH).join("");
  const wordEnd = start.search(/\s\S*$/);
  return `${(wordEnd > start.length / 2 ? start.slice(0, wordEnd) : start).trimEnd()} […]`;
}

/**
 * Lets a written out address go to the next line after a slash, as Firefox does
 * by itself. The targets of links and images stay as they are.
 */
function breakAddresses(text: string): string {
  return text.replaceAll(/(?<![(<"'=]|\]:\s*)\bhttps?:\/\/[^\s<>()]+/g, (url) =>
    url.replaceAll(/(?<=[^/:]\/)(?=[^/])/g, "\u200B"),
  );
}

/** Characters of code that fit next to each other in the picture. */
const CODE_COLUMNS = 36;
/** The same beside line numbers. */
const NUMBERED_COLUMNS = 30;
const CODE_BLOCK = /(^ *(?:```|~~~)[^]*?(?:^ *(?:```|~~~) *$|(?![^])))/m;

/** Goes on in a new line, further in than the next level of the code. */
function wrapCodeLine(line: string): string {
  const indent = `${/^\s*/.exec(line)?.[0] ?? ""}    `;
  const lines: string[] = [];
  let rest = line;
  while (rest.length > CODE_COLUMNS && indent.length < CODE_COLUMNS / 2) {
    const space = rest.lastIndexOf(" ", CODE_COLUMNS);
    const mark = rest
      .slice(0, CODE_COLUMNS)
      .search(/[,;(){}[\]][^,;(){}[\]]*$/);
    const end = space >= indent.length ? space : mark + 1;
    if (end <= indent.length) {
      break;
    }
    lines.push(rest.slice(0, end));
    rest = indent + rest.slice(end).trimStart();
  }
  return [...lines, rest].join("\n");
}

/** Line breaks a narrow picture needs and the wide chat does not. */
function layOutText(text: string, wrapsCode: boolean): string {
  return text
    .split(CODE_BLOCK)
    .map((part, index) =>
      index % 2 === 1
        ? wrapsCode
          ? part.split("\n").map(wrapCodeLine).join("\n")
          : part
        : breakAddresses(part).replaceAll(/^ *\|.*$/gm, (row) =>
            // A number stays with its unit.
            row.replaceAll(/(?<=\d) (?=\p{L})/gu, "\u00A0"),
          ),
    )
    .join("");
}

/** The images among the files, without the names the person gave them. */
function questionImages(message: ChatMessage): FileAttachment[] {
  return (message.metadata?.attachments ?? []).flatMap((file) =>
    file.mimeType.startsWith("image/") && !file.unavailable
      ? [{ ...file, filename: "" }]
      : [],
  );
}

/** A message of the chat with nothing in it but what the picture shows. */
function plainMessage(
  message: ChatMessage,
  content: string,
  metadata: ChatMessage["metadata"] = {},
): ChatMessage {
  return {
    ...message,
    content,
    metadata,
    authorId: null,
    authorName: null,
    skill: null,
  };
}

function answerImages(message: ChatMessage): string[] {
  const media = message.metadata?.generatedMedia;
  const toolCall = message.metadata?.toolCall;
  return [
    ...(media?.type === "image" && media.url ? [media.url] : []),
    ...(toolCall ? getToolImageUrls(toolCall) : []),
  ];
}

/** Follows the branch upwards from the answer to the question before it. */
export function pictureContent(
  messages: readonly ChatMessage[],
  answerId: string,
): PictureContent | null {
  const byId = new Map(messages.map((message) => [message.id, message]));
  const last = byId.get(answerId);
  if (!last) {
    return null;
  }
  const parts: ChatMessage[] = [];
  let current: ChatMessage | undefined = last;
  while (current && current.role !== ChatMessageRole.USER) {
    const isSameAnswer =
      current === last ||
      (last.sequenceId !== null && current.sequenceId === last.sequenceId);
    if (isSameAnswer && !current.metadata?.isCompacting) {
      parts.unshift(current);
    }
    byId.delete(current.id);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  const answer = parts
    .filter(({ role }) => role === ChatMessageRole.ASSISTANT)
    .map(({ content }) => stripThinking(content ?? ""))
    .filter(Boolean)
    .join("\n\n");
  const question = shortenQuestion(
    current?.content ||
      current?.metadata?.variants?.find(({ modality }) => modality === "text")
        ?.content ||
      "",
  );
  const hasWrappedCode = answer
    .split(CODE_BLOCK)
    .some(
      (part, index) =>
        index % 2 === 1 &&
        part.split("\n").some((line) => line.length > NUMBERED_COLUMNS),
    );
  const written = { ...last, role: ChatMessageRole.ASSISTANT };
  const images = [...new Set(parts.flatMap(answerImages))].filter(
    (url) => !isImageInText(url, answer),
  );
  return {
    question: current && question ? plainMessage(current, question) : null,
    questionImages: current ? questionImages(current) : [],
    answer: [
      plainMessage(written, layOutText(answer, hasWrappedCode)),
      ...images.map((url) => ({
        ...plainMessage(written, "", {
          generatedMedia: {
            type: "image" as const,
            url,
            prompt: "",
            modelId: "",
          },
        }),
        id: `${last.id}:${url}`,
      })),
    ],
    hasWrappedCode,
  };
}
