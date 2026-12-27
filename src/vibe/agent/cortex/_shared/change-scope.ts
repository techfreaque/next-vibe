import "server-only";

/**
 * Whether the user said which files an assistant may change.
 *
 * Every change is kept as a version, so an assistant in a chat may change what
 * it needs to. It has to show the user the list first when it wants to delete
 * or move a file the user did not name in that chat, or to change more than
 * UNNAMED_CHANGES of them. Nothing here reads how a request is worded: a name
 * is in the chat or it is not.
 *
 * An agent the chat started answers to the same user and shares the count. A
 * run nobody watches (a scheduled task) has no user to ask and is not held up.
 */
import { and, eq, inArray, or, sql } from "drizzle-orm";
import {
  type CortexChangeAction,
  type CortexChangeScope,
  cortexChangeScope,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { db } from "next-vibe/database";

import { chatMessages } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { CORTEX_PROPOSE_ALIAS, UNNAMED_CHANGES } from "../constants";

/** A name without a path or extension counts from this length on. */
const MIN_BARE_NAME = 3;

type Reader = Pick<typeof db, "select">;
type Word = NonNullable<CortexChangeScope["word"]>;

export interface ChangeScope {
  /** The files of `paths` that need the user's word first. */
  unnamed: (
    reader: Reader,
    paths: readonly string[],
    action: CortexChangeAction,
  ) => Promise<string[]>;
  /** A file this request made: changing it again needs no word. */
  made: (path: string) => void;
}

/** One spelling for names: "My_Notes" and "my-notes" are the same. */
const fold = (text: string): string =>
  text
    .normalize("NFC")
    .toLowerCase()
    .replaceAll(/[\s_-]+/g, " ");

const quoted = (text: string): string =>
  text.replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`);

function mentions(text: string, name: string, slash: "?" | ""): boolean {
  return new RegExp(
    String.raw`(?<![\p{L}\p{N}/])/${slash}${quoted(fold(name))}(?![\p{L}\p{N}]|[/.][\p{L}\p{N}])`,
    "u",
  ).test(text);
}

/** True when `text` names this file or a folder it is in. */
export function namesFile(text: string, path: string): boolean {
  const folded = fold(text);
  const parts = path.split("/").filter(Boolean);
  const file = parts.at(-1) ?? "";
  const stem = file.replace(/\.[^.]+$/, "");
  // The file, by its name or any longer part of its path.
  for (let start = parts.length - 1; start >= 0; start--) {
    if (mentions(folded, parts.slice(start).join("/"), "?")) {
      return true;
    }
  }
  if (stem.length >= MIN_BARE_NAME && mentions(folded, stem, "?")) {
    return true;
  }
  // A folder above it. The root of all files counts only as a path: "my
  // documents" is what people call everything they have.
  for (let end = parts.length - 1; end > 0; end--) {
    if (mentions(folded, parts.slice(0, end).join("/"), "")) {
      return true;
    }
    for (let start = end - 1; start > 0; start--) {
      const folder = parts.slice(start, end).join("/");
      if (folder.length >= MIN_BARE_NAME && mentions(folded, folder, "?")) {
        return true;
      }
    }
  }
  return false;
}

/** What the user wrote in a chat, and approved there. */
async function loadWord(reader: Reader, threadId: string): Promise<Word> {
  const call = sql`${chatMessages.metadata}->'toolCall'`;
  const rows = await reader
    .select({
      text: sql<
        string | null
      >`CASE WHEN ${chatMessages.role} = ${ChatMessageRole.USER} THEN ${chatMessages.content} END`,
      approved: sql<
        Word["approved"] | null
      >`CASE WHEN ${chatMessages.role} = ${ChatMessageRole.TOOL} THEN COALESCE(${call}->'result'->'result'->'approved', ${call}->'result'->'approved') END`,
    })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        inArray(chatMessages.role, [
          ChatMessageRole.USER,
          ChatMessageRole.TOOL,
        ]),
        or(
          eq(chatMessages.role, ChatMessageRole.USER),
          sql`(${call}->>'isConfirmed' = 'true' AND ${CORTEX_PROPOSE_ALIAS} IN (${call}->>'toolName', ${call}->'args'->>'toolName'))`,
        ),
      ),
    );
  return {
    texts: rows.flatMap(({ text }) => (text ? [text] : [])),
    approved: rows.flatMap(({ approved }) =>
      Array.isArray(approved) ? approved : [],
    ),
  };
}

/** Approved for this action. A folder is approved with what is in it. */
const isApproved = (
  approved: Word["approved"],
  path: string,
  action: CortexChangeAction,
): boolean =>
  approved.some(
    (entry) =>
      entry.action === action &&
      (entry.path === path ||
        (action !== "change" && path.startsWith(`${entry.path}/`))),
  );

const withoutWord = (
  { texts, approved }: Word,
  paths: readonly string[],
  action: CortexChangeAction,
): string[] =>
  paths.filter(
    (path) =>
      !isApproved(approved, path, action) &&
      !texts.some((text) => namesFile(text, path)),
  );

/** Count these files, or name those that are too many. */
async function unnamedIn(
  scope: CortexChangeScope,
  reader: Reader,
  paths: readonly string[],
  action: CortexChangeAction,
): Promise<string[]> {
  const open = paths.filter((path) => !scope.made.has(path));
  if (open.length === 0) {
    return [];
  }
  scope.word ??= await loadWord(reader, scope.threadId);
  const unnamed = withoutWord(scope.word, open, action);
  if (action !== "change") {
    return unnamed;
  }
  const added = unnamed.filter((path) => !scope.changed.has(path));
  if (scope.changed.size + added.length > UNNAMED_CHANGES) {
    return added;
  }
  for (const path of added) {
    scope.changed.add(path);
  }
  return [];
}

/** Null when there is no user to ask. */
export function changeScope(context: ToolExecutionContext): ChangeScope | null {
  const { callerFileWord, threadId } = context;
  if (callerFileWord) {
    // The chat is on another instance, which sent its answer along. A chat
    // that is copied here has the words, too.
    return {
      made: () => undefined,
      unnamed: async (reader, paths, action): Promise<string[]> =>
        callerFileWord.named || (action === "change" && callerFileWord.room)
          ? []
          : threadId
            ? withoutWord(await loadWord(reader, threadId), paths, action)
            : [...paths],
    };
  }
  const scope = cortexChangeScope(context);
  return (
    scope && {
      made: (path): void => {
        scope.made.add(path);
      },
      unnamed: (reader, paths, action): Promise<string[]> =>
        unnamedIn(scope, reader, paths, action),
    }
  );
}

/**
 * The answer for a call that runs on another instance: that one has the files,
 * this one has the chat. Only the answer travels, never what the user wrote.
 */
export async function fileWordFor(
  reader: Reader,
  context: ToolExecutionContext,
  paths: readonly string[],
  action: CortexChangeAction,
): Promise<ToolExecutionContext["callerFileWord"]> {
  const scope = cortexChangeScope(context);
  if (!scope || paths.length === 0) {
    return undefined;
  }
  if (context.isConfirmedReExecution === true) {
    return { named: true, room: true };
  }
  scope.word ??= await loadWord(reader, scope.threadId);
  if (withoutWord(scope.word, paths, action).length === 0) {
    return { named: true, room: true };
  }
  return {
    named: false,
    room:
      action === "change" &&
      (await unnamedIn(scope, reader, paths, action)).length === 0,
  };
}
