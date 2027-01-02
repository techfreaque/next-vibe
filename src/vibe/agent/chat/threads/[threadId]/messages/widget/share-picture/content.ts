/**
 * What a picture of a chat can hold: the finished messages of one branch, each
 * without names and files nobody chose to show.
 */
import type { ChatMessage } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { buildMessagePath } from "../../thread-builder";
import {
  groupMessagesBySequence,
  type MessageGroup,
} from "../message-grouping";
import { isToolRunning } from "../tool-call-result";
import { CODE_COLUMNS, NUMBERED_COLUMNS } from "./layout";

type FileAttachment = NonNullable<
  NonNullable<ChatMessage["metadata"]>["attachments"]
>[number];

/** A message as the person sees it: a whole answer with its steps is one. */
export interface PictureMessage {
  /** The last row of the answer: older rows of it can still be loaded. */
  id: string;
  /** All rows of the chat it stands for. */
  rowIds: string[];
  isQuestion: boolean;
  group: MessageGroup;
  /** Images the person sent: shown only when they choose to. */
  images: FileAttachment[];
  /** A line that was wrapped has no number of its own: then none is shown. */
  hasWrappedCode: boolean;
}

/**
 * The branch a picture shows: the one in the chat. Flat and Threaded show all
 * branches, so there it is the one of the message the person starts from.
 */
export function pictureBranch(
  messages: ChatMessage[],
  shownPath: ChatMessage[],
  startId: string | undefined,
): ChatMessage[] {
  return startId === undefined || shownPath.some(({ id }) => id === startId)
    ? shownPath
    : buildMessagePath(messages, {}, startId).path;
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

function hasLongCode(text: string): boolean {
  return text
    .split(CODE_BLOCK)
    .some(
      (part, index) =>
        index % 2 === 1 &&
        part.split("\n").some((line) => line.length > NUMBERED_COLUMNS),
    );
}

/** Line breaks a picture needs, because nobody can scroll sideways in it. */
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

/** The row with only what a picture may show: no names and no receipt. */
function plainRow(
  row: ChatMessage,
  content: string | null,
  metadata: ChatMessage["metadata"],
): ChatMessage {
  return {
    ...row,
    content,
    metadata,
    authorId: null,
    authorName: null,
    skill: null,
  };
}

function plainQuestion(row: ChatMessage): ChatMessage {
  return plainRow(
    row,
    row.content ||
      (row.metadata?.variants?.find(({ modality }) => modality === "text")
        ?.content ??
        ""),
    {},
  );
}

function plainAnswer(row: ChatMessage, wrapsCode: boolean): ChatMessage {
  const { toolCall, generatedMedia, attachments } = row.metadata ?? {};
  return plainRow(row, layOutText(row.content ?? "", wrapsCode), {
    ...(toolCall && { toolCall }),
    ...(generatedMedia && { generatedMedia }),
    ...(attachments && { attachments }),
  });
}

function isUnfinished({ metadata }: ChatMessage): boolean {
  return !!(
    metadata?.isStreaming ||
    metadata?.isQueued ||
    metadata?.isOptimistic ||
    metadata?.isTranscribing ||
    metadata?.toolCall?.waitingForConfirmation ||
    metadata?.toolCall?.isInputStreaming
  );
}

function hasSomethingToShow({ content, metadata, role }: ChatMessage): boolean {
  return !!(
    role === ChatMessageRole.ERROR ||
    content?.trim() ||
    metadata?.toolCall ||
    metadata?.generatedMedia ||
    metadata?.attachments?.length ||
    metadata?.variants?.length
  );
}

/**
 * The finished messages of a branch, in the order of the chat. While the thread
 * works, the answer at its end is not finished, even between two steps.
 */
export function pictureMessages(
  branch: ChatMessage[],
  isRunning: boolean,
): PictureMessage[] {
  const groups = groupMessagesBySequence(branch);
  return groups.flatMap((group, index) => {
    const rows = [group.primary, ...group.continuations];
    const isQuestion = group.primary.role === ChatMessageRole.USER;
    const shown = rows.filter(
      (row) =>
        !row.metadata?.isCompacting &&
        !row.metadata?.compactingFailed &&
        hasSomethingToShow(row),
    );
    const [first, ...rest] = shown;
    if (
      !first ||
      rows.some(isUnfinished) ||
      (isRunning &&
        (rows.some(
          ({ metadata }) =>
            metadata?.toolCall && isToolRunning(metadata.toolCall),
        ) ||
          (!isQuestion && index === groups.length - 1)))
    ) {
      return [];
    }
    const hasWrappedCode =
      !isQuestion && rows.some(({ content }) => hasLongCode(content ?? ""));
    return [
      {
        id: rows.at(-1)?.id ?? first.id,
        rowIds: rows.map(({ id }) => id),
        isQuestion,
        hasWrappedCode,
        images: isQuestion
          ? (first.metadata?.attachments ?? []).flatMap((file) =>
              file.mimeType.startsWith("image/") && !file.unavailable
                ? // Without the name the person gave it.
                  [{ ...file, filename: "" }]
                : [],
            )
          : [],
        group: isQuestion
          ? { ...group, primary: plainQuestion(first), continuations: [] }
          : {
              ...group,
              primary: plainAnswer(first, hasWrappedCode),
              continuations: rest.map((row) =>
                plainAnswer(row, hasWrappedCode),
              ),
            },
      },
    ];
  });
}

/** How a message begins, for a screen reader: without the reasoning. */
export function openingWords({ group }: PictureMessage): string {
  for (const { content } of [group.primary, ...group.continuations]) {
    const text = (content ?? "")
      .replaceAll(/<think>[^]*?(?:<\/think>|(?![^]))/gi, "")
      .trim();
    if (text) {
      return text.slice(0, 80);
    }
  }
  return "";
}

/** An answer with the question before it. */
export function answerWithQuestion(
  messages: readonly PictureMessage[],
  rowId: string,
): string[] {
  const index = messages.findIndex(({ rowIds }) => rowIds.includes(rowId));
  if (index === -1) {
    return [];
  }
  const question = messages
    .slice(0, index)
    .findLast(({ isQuestion }) => isQuestion);
  return [...(question ? [question.id] : []), messages[index].id];
}

/** The messages of which a part is among these rows of the chat. */
export function messagesWithRows(
  messages: readonly PictureMessage[],
  rowIds: ReadonlySet<string>,
): string[] {
  return messages
    .filter((message) => message.rowIds.some((id) => rowIds.has(id)))
    .map(({ id }) => id);
}

export type PictureLine =
  | { kind: "message"; message: PictureMessage; withLogo: boolean }
  /** Stands where messages between two chosen ones were left out. */
  | { kind: "gap"; id: string };

/** What the picture shows, from top to bottom. */
export function pictureLines(
  messages: readonly PictureMessage[],
  chosen: ReadonlySet<string>,
): PictureLine[] {
  const lines: PictureLine[] = [];
  let leftOut = false;
  for (const message of messages) {
    if (!chosen.has(message.id)) {
      leftOut = lines.length > 0;
      continue;
    }
    if (leftOut) {
      lines.push({ kind: "gap", id: message.id });
    }
    leftOut = false;
    lines.push({ kind: "message", message, withLogo: lines.length === 0 });
  }
  return lines;
}
