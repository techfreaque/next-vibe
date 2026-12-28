/**
 * What the requests of a nightly memory run may answer. What is not in these
 * forms cannot happen: the one that reads what others wrote has no form for a
 * change, only for a line that is added with its source.
 */

import { findReplace } from "../_shared/edit-operations";
import { DREAM_LOG } from "./paths";
import {
  type DreamProposal,
  dreamProposalSchema,
  type SeenFiles,
} from "./proposal";

type Changes = DreamProposal["changes"];

const CHANGE =
  /^<(write|edit|move) path="([^"\n]+)"(?: to="([^"\n]+)")?(?: item="([^"\n]*)")? *(?:\/>|>\n?([\s\S]*?)\n?<\/\1>)/gm;
const EDIT =
  /^\s*<find>\n?([\s\S]*?)\n?<\/find>\s*<replace>\n?([\s\S]*?)\n?<\/replace>\s*$/;
const DOCUMENT_EDIT = /^<edit>([\s\S]*?)<\/edit>/gm;
const ORDER = /^<order>([\s\S]*?)<\/order>/gm;
const AGREED = /^<agreed item="(\d+)" *\/>/gm;
const LINE = /^<line item="([^"\n]+)" in="([^"\n]+)">([\s\S]*?)<\/line>/gm;
const ANY_CHANGE = /^<(?:write|edit|move|order|agreed|line)\b/m;

/** The changes in a text and what is left of it, or null when one is broken. */
function readChanges(body: string): { changes: Changes; rest: string } | null {
  const changes = [...body.matchAll(CHANGE)].map(
    ([, kind, path, to, , text = ""]) => {
      const edit = EDIT.exec(text);
      return kind === "edit"
        ? { kind, path, find: edit?.[1], replace: edit?.[2] }
        : { kind, path, to, content: text };
    },
  );
  const read = dreamProposalSchema.shape.changes.safeParse(changes);
  return read.success
    ? { changes: read.data, rest: body.replaceAll(CHANGE, "") }
    : null;
}

/** Would these changes go through on the files as they were read? */
function fit(changes: Changes, seen: SeenFiles, all: SeenFiles): boolean {
  const texts = new Map(seen);
  const taken = new Set(all.keys());
  return changes.every((change) => {
    const text = texts.get(change.path);
    if (change.kind === "move") {
      if (!taken.has(change.path) || taken.has(change.to)) {
        return false;
      }
      taken.delete(change.path);
      taken.add(change.to);
      if (text !== undefined) {
        texts.delete(change.path);
        texts.set(change.to, text);
      }
      return true;
    }
    if (change.kind === "write") {
      if (text === undefined && taken.has(change.path)) {
        return false;
      }
      texts.set(change.path, change.content);
      taken.add(change.path);
      return true;
    }
    const edited = findReplace(text ?? "", change.find, change.replace, false);
    if (edited.kind !== "edited") {
      return false;
    }
    texts.set(change.path, edited.content);
    return true;
  });
}

/** Where the person's own words are kept. The review of the week is a report. */
function isNote(path: string): boolean {
  return path.startsWith("/memories/") || path.startsWith(`${DREAM_LOG}/`);
}

export interface OwnAnswer extends DreamProposal {
  /** What the person wants in a document, which this request never sees. */
  orders: string[];
  /** The messages the change of a note rests on, by its path (facts.ts). */
  basis: Map<string, number[]>;
  /** Messages that say yes to something, by their place in the request. */
  agreed: number[];
}

/** The answer to the person's own words, or null when it is none. */
export function readOwn(
  answer: string,
  files: {
    seen: SeenFiles;
    all: SeenFiles;
  },
): OwnAnswer | null {
  // It comes last, so an answer that was cut off has none.
  const summary = /^<summary>([\s\S]*?)<\/summary>/m.exec(answer);
  const read = summary && readChanges(answer.slice(0, summary.index));
  if (!summary || !read) {
    return null;
  }
  const { changes } = read;
  const orders = [...read.rest.matchAll(ORDER)].map(([, text = ""]) =>
    text.replaceAll(/\s+/g, " ").trim(),
  );
  const agreed = [...read.rest.matchAll(AGREED)].map(
    ([, item]) => Number(item) - 1,
  );
  // A change that cannot be read must not get lost silently.
  if (
    ANY_CHANGE.test(read.rest.replaceAll(ORDER, "").replaceAll(AGREED, "")) ||
    !fit(changes, files.seen, files.all) ||
    changes.some(
      (change) =>
        !isNote(change.path) ||
        (change.kind === "move" &&
          (!isNote(change.to) || !files.seen.has(change.path))),
    ) ||
    orders.includes("")
  ) {
    return null;
  }
  const basis = new Map<string, number[]>();
  for (const [, , path = "", , item = ""] of answer
    .slice(0, summary.index)
    .matchAll(CHANGE)) {
    basis.set(path, [
      ...(basis.get(path) ?? []),
      ...[...item.matchAll(/\d+/g)].map(([place]) => Number(place) - 1),
    ]);
  }
  return {
    changes,
    orders,
    basis,
    agreed,
    summary: (summary[1] ?? "").trim(),
  };
}

/**
 * The answer about one document, or null when it is none. Only edits, and only
 * of that document: the server writes the path, the model has no say in it.
 */
export function readDocument(
  answer: string,
  path: string,
  text: string,
): Changes | null {
  const end = /^<end *\/>/m.exec(answer);
  if (!end) {
    return null;
  }
  const body = answer.slice(0, end.index);
  const changes: Changes = [];
  for (const [, edit = ""] of body.matchAll(DOCUMENT_EDIT)) {
    const [, find, replace] = EDIT.exec(edit) ?? [];
    if (!find || replace === undefined) {
      return null;
    }
    changes.push({ kind: "edit", path, find, replace });
  }
  const files = new Map([[path, text]]);
  return /^</m.test(body.replaceAll(DOCUMENT_EDIT, "")) ||
    !fit(changes, files, files)
    ? null
    : changes;
}

export interface OutsideLine {
  item: number;
  target: string;
  text: string;
}

/** The answer to what others wrote: lines and nothing else, or null. */
export function readOutside(
  answer: string,
  given: {
    /** What the items were marked with, in their order. */
    codes: readonly string[];
    memories: readonly string[];
  },
): OutsideLine[] | null {
  const end = /^<end *\/>/m.exec(answer);
  if (!end) {
    return null;
  }
  const body = answer.slice(0, end.index);
  if (/^</m.test(body.replaceAll(LINE, ""))) {
    return null;
  }
  const lines: OutsideLine[] = [];
  for (const [, code = "", target = "", raw = ""] of body.matchAll(LINE)) {
    const item = given.codes.indexOf(code);
    if (item === -1 || !given.memories.includes(target)) {
      return null;
    }
    // One line: it cannot bring a heading or a list of its own.
    const text = raw.replaceAll(/\s+/g, " ").trim();
    if (text !== "") {
      lines.push({ item, target, text });
    }
  }
  return lines;
}
