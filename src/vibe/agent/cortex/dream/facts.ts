import "server-only";

/**
 * A line of the notes may only lose something when the person's own message
 * names what the line is about. The model says which message that is, the
 * server looks. What is not covered stays, and the person is asked: a line kept
 * by mistake costs a tap, one that is gone is never missed.
 */
import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { noteHeader } from "../_shared/text-utils";
import { type DreamProposal, type SeenFiles, textAfter } from "./proposal";

type Changes = DreamProposal["changes"];

export interface Doubt {
  /** The note it stands in. */
  path: string;
  text: string;
}

/** Languages the database knows the function words of. */
const LANGUAGES = [
  "english",
  "german",
  "spanish",
  "french",
  "italian",
  "portuguese",
  "hindi",
  "indonesian",
];
/** The two it does not know: Polish and Slovak. */
const MORE_FUNCTION_WORDS = new Set(
  "ale albo bardzo bez być była było były był będzie będą ceste czy dla dlatego dlho gdy gdzie ich iba jak jako jeho jej jest jeszcze jestem już kde kedy keď które który która którzy ktorá ktoré ktorý ktorí lebo len mam mamy mnie moja moje mój môj może mám máme nad nam nas nie nich nim niż oraz pod potrzebuję pre pred przed przez przy sme som są się tak také tam tego tej ten tento też tie tiež tylko tým tych tym viac więc wszystko však za żeby že sú bol bola bolo boli bude budú ako aby alebo ani".split(
    " ",
  ),
);

const TOKEN = /[\p{L}\p{M}\p{N}]+/gu;

function tokens(text: string): string[] {
  return text.toLowerCase().match(TOKEN) ?? [];
}

/** Words like "with" and "the" are in every sentence and name nothing. */
async function functionWords(texts: Iterable<string>): Promise<Set<string>> {
  const words = [...new Set([...texts].flatMap(tokens))];
  if (words.length === 0) {
    return new Set();
  }
  const { rows } = await db.execute<{ word: string }>(sql`
    SELECT word FROM jsonb_array_elements_text(${JSON.stringify(words)}::jsonb) AS word
    WHERE EXISTS (
      SELECT 1 FROM jsonb_array_elements_text(${JSON.stringify(LANGUAGES)}::jsonb) AS language
      WHERE length(to_tsvector(language::regconfig, word)) = 0)
  `);
  return new Set([
    ...rows.map(({ word }) => word),
    ...words.filter((word) => MORE_FUNCTION_WORDS.has(word)),
  ]);
}

/** Can this word name something? Numbers and very short words cannot. */
function names(word: string): boolean {
  return word.length >= 3 && !/^\p{N}+$/u.test(word);
}

/** "bed" and "beds", "Umzug" and "Umzugstermin". */
function sameWord(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short === long || (short.length >= 4 && long.startsWith(short));
}

function share(a: readonly string[], b: readonly string[]): boolean {
  return a.some((word) => b.some((other) => sameWord(word, other)));
}

const BULLET = /^\s*(?:(?:[-*+]|\d+[.)])\s+)?(?:\[.\]\s+)?/;

/** A line as the person is asked about it. */
export function factOf(line: string): string {
  return line.replace(BULLET, "").trim();
}

/** What a line is about: "Tom" in "- Tom: helps with the move". */
function subjectOf(
  line: string,
  isFunctionWord: (word: string) => boolean,
): { words: string[]; labelled: boolean } {
  const text = line.replace(BULLET, "").replaceAll("**", "");
  const named = (part: string): string[] =>
    tokens(part).filter((word) => names(word) && !isFunctionWord(word));
  const label = named(/^(.{2,60}?):\s/.exec(text)?.[1] ?? "");
  return label.length > 0
    ? { words: label, labelled: true }
    : { words: named(text), labelled: false };
}

interface Note {
  header: string;
  lines: string[];
}

function split(text: string): Note {
  const header = noteHeader(text)?.header ?? "";
  return { header, lines: text.slice(header.length).split("\n") };
}

/** Headings, empty lines and the hints of a template hold no fact. */
function isFact(line: string): boolean {
  return /[\p{L}\p{N}]/u.test(line) && !/^\s*(?:#|<!--.*-->\s*$)/.test(line);
}

/** Line `index` of the old text, behind the line it stood behind. */
function putBack(now: string[], old: readonly string[], index: number): void {
  const neighbour = old
    .slice(0, index)
    .findLast((other) => other.trim() !== "" && now.includes(other));
  const place = neighbour
    ? now.indexOf(neighbour) + 1
    : now.findLastIndex((other) => other.trim() !== "") + 1;
  // Not glued to a heading above an empty line.
  const gap = neighbour?.startsWith("#") && now[place] === "" ? 1 : 0;
  now.splice(place + gap, 0, old[index] ?? "");
}

/** The text with one line of its old version back in its place. */
export function withLineBack(
  text: string,
  old: string,
  isIt: (line: string) => boolean,
): string {
  const { header, lines } = split(text);
  const before = split(old).lines;
  const index = before.findIndex(isIt);
  if (index !== -1 && !lines.some(isIt)) {
    putBack(lines, before, index);
  }
  return `${header}${lines.join("\n")}`;
}

function isArchived(text: string): boolean {
  return /^archived:\s*true\s*$/m.test(split(text).header);
}

export async function keepFacts({
  changes,
  basis,
  before,
  said,
}: {
  changes: Changes;
  /** The messages a change of this note rests on, by their place in `said`. */
  basis: ReadonlyMap<string, readonly number[]>;
  before: SeenFiles;
  /** The person's own messages, without anything of ours. Empty: not theirs. */
  said: readonly string[];
}): Promise<{ changes: Changes; doubts: Doubt[] }> {
  /** The notes as they would be, and where each one was. */
  const after = new Map(
    [...before].filter(([path]) => path.startsWith("/memories/")),
  );
  const cited = new Map<string, Set<number>>();
  const was = new Map([...after.keys()].map((path) => [path, path]));
  for (const change of changes) {
    if (!change.path.startsWith("/memories/")) {
      continue;
    }
    const messages = cited.get(change.path) ?? new Set();
    for (const place of basis.get(change.path) ?? []) {
      messages.add(place);
    }
    cited.set(change.path, messages);
    if (change.kind === "move") {
      const text = after.get(change.path);
      const origin = was.get(change.path);
      after.delete(change.path);
      was.delete(change.path);
      cited.set(change.to, messages);
      if (text !== undefined && origin !== undefined) {
        after.set(change.to, text);
        was.set(change.to, origin);
      }
      continue;
    }
    const text = textAfter(change, after.get(change.path));
    if (text !== null) {
      after.set(change.path, text);
    }
  }

  const live = [...after.values()]
    .filter((text) => !isArchived(text))
    .flatMap((text) => split(text).lines);
  const standing = new Set(live.map((line) => line.trim()));
  const missing = [...after].flatMap(([path, text]) => {
    const old = before.get(was.get(path) ?? "");
    return old === undefined || old === text || isArchived(old)
      ? []
      : split(old).lines.flatMap((line, index) =>
          isFact(line) && !standing.has(line.trim())
            ? [{ path, line, index }]
            : [],
        );
  });
  if (missing.length === 0) {
    return { changes, doubts: [] };
  }
  const ignored = await functionWords([
    ...missing.map(({ line }) => line),
    ...live,
    ...said,
  ]);
  const isFunctionWord = (word: string): boolean => ignored.has(word);
  const content = (text: string): string[] =>
    tokens(text).filter((word) => !isFunctionWord(word));
  const lines = live.filter(isFact).map((text) => ({
    text,
    words: content(text),
  }));

  /** Said in other words, or spread over lines about the same thing. */
  const stillThere = (line: string): boolean => {
    const wanted = content(line);
    const subject = subjectOf(line, isFunctionWord);
    const about = subject.labelled
      ? new Set(
          lines
            .filter(({ words }) => share(subject.words, words))
            .flatMap(({ words }) => words),
        )
      : new Set<string>();
    return (
      wanted.every((word) => about.has(word)) ||
      lines.some(({ words }) => wanted.every((word) => words.includes(word)))
    );
  };
  const isCovered = (path: string, line: string): boolean => {
    const { words } = subjectOf(line, isFunctionWord);
    return [...(cited.get(path) ?? [])].some((place) =>
      share(words, content(said[place] ?? "").filter(names)),
    );
  };

  const kept = missing.filter(
    ({ path, line }) => !stillThere(line) && !isCovered(path, line),
  );
  if (kept.length === 0) {
    return { changes, doubts: [] };
  }
  const doubts: Doubt[] = [];
  for (const path of new Set(kept.map((entry) => entry.path))) {
    const old = before.get(was.get(path) ?? "") ?? "";
    const next = after.get(path) ?? "";
    // Put away as a double, and it was none: it stays as it was.
    if (isArchived(next)) {
      after.set(path, old);
      continue;
    }
    const oldLines = split(old).lines;
    const { header, lines: now } = split(next);
    for (const { line, index } of kept.filter((entry) => entry.path === path)) {
      // What the model left of it goes, unless it says something new.
      const words = new Set(content(line));
      const { words: subject } = subjectOf(line, isFunctionWord);
      const left = now.findIndex((candidate) => {
        const rest = content(candidate);
        return (
          isFact(candidate) &&
          !oldLines.includes(candidate) &&
          share(subject, rest) &&
          rest.every((word) => words.has(word))
        );
      });
      if (left !== -1) {
        now.splice(left, 1, line);
      } else {
        putBack(now, oldLines, index);
      }
      doubts.push({ path, text: factOf(line) });
    }
    after.set(path, `${header}${now.join("\n")}`);
  }

  // The notes as decided here, in place of what the model did to them.
  return {
    changes: [
      ...changes.filter(
        ({ kind, path }) => kind === "move" || !path.startsWith("/memories/"),
      ),
      ...[...after].flatMap(([path, text]) =>
        text === before.get(was.get(path) ?? "") || text === ""
          ? []
          : [{ kind: "write" as const, path, content: text }],
      ),
    ],
    doubts,
  };
}

/**
 * Something with letters and digits the person typed, like a password. The
 * text about the night is stored, too, so it never says one again.
 */
export function withoutSecrets(text: string, said: readonly string[]): string {
  return text.replaceAll(/[^\s"'„“”‚‘’«»()[\]]{8,}/g, (part) => {
    const word = part.replace(/[.,;:!?]+$/, "");
    return /\p{L}/u.test(word) &&
      /\p{N}/u.test(word) &&
      said.some((message) => message.includes(word))
      ? `…${part.slice(word.length)}`
      : part;
  });
}
