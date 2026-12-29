import { readableFileName } from "next-vibe/agent/cortex/_shared/readable-file-name";
import {
  cortexFolderName,
  readableName,
} from "next-vibe/agent/cortex/_shared/roots";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  type CortexEntry,
  folderOf,
  isDirEntry,
  ROOT_PATH,
} from "../workspace-types";

/** What a person calls an entry. The path stays for tools and for copying. */
export function entryName(entry: CortexEntry, locale: CountryLanguage): string {
  return isDirEntry(entry)
    ? cortexFolderName(entry.entryPath, locale, entry.title ?? entry.name)
    : (entry.title ?? readableFileName(entry.entryPath, locale));
}

const LONG_NAME = 44;
const NAME_END = 14;

/** A long name keeps its end: that is where two of them differ. */
export function bothEnds(name: string): string {
  if (name.length <= LONG_NAME) {
    return name;
  }
  // Whole words, where there are any.
  const start = name
    .slice(0, LONG_NAME - NAME_END)
    .replace(/(\S)\s+\S*$/, "$1");
  const end = name.slice(-NAME_END).replace(/^\S*\s+(?=\S)/, "");
  return `${start}… ${end}`;
}

/** A folder where it stands alone: "04" says nothing without the one above. */
export function folderLabel(
  path: string,
  locale: CountryLanguage,
  names: ReadonlyMap<string, string>,
): string {
  const name = cortexFolderName(path, locale, names.get(path));
  const parent = folderOf(path);
  return /^\d+$/.test(name) && parent !== ROOT_PATH
    ? `${cortexFolderName(parent, locale, names.get(parent))} / ${name}`
    : name;
}

/** What a person typed for a folder, as a path can hold it. */
export function typedFolderName(typed: string): string {
  return (
    typed
      .trim()
      .replaceAll(/[/\\%]/g, "-")
      .replaceAll(/\.{2,}/g, ".")
      // As the assistant names its files. Shown with spaces again.
      .replaceAll(/\s+/g, "-")
  );
}

/** The same for a file. Without an ending it is a note. */
export function typedFileName(typed: string): string {
  const name = typedFolderName(typed);
  return /\.[a-z0-9]{1,8}$/i.test(name) ? name : `${name}.md`;
}

/** The part of a name a person edits when renaming, as they read it. */
export function editableName(entry: CortexEntry): string {
  return isDirEntry(entry) || entry.name.endsWith(".md")
    ? readableName(entry.name.replace(/\.md$/, ""))
    : entry.name;
}
