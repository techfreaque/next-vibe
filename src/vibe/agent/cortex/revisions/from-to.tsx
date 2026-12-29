"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { readableFileName } from "../_shared/readable-file-name";
import { cortexFolderName } from "../_shared/roots";
import {
  CortexRevisionOperation,
  type CortexRevisionOperationValue,
} from "./enum";
import type { CortexRevisionsT } from "./i18n";

const ARROW = "→";

interface Change {
  path: string;
  previousPath: string | null;
}

const folderOf = (path: string): string => path.slice(0, path.lastIndexOf("/"));

function changedFolder({ path, previousPath }: Change): boolean {
  return previousPath !== null && folderOf(previousPath) !== folderOf(path);
}

/** What was done, in a word. A new name in the same folder is no move. */
export function operationLabel(
  operation: CortexRevisionOperationValue,
  change: Change,
  t: CortexRevisionsT,
): string {
  return operation === CortexRevisionOperation.MOVE &&
    change.previousPath !== null &&
    !changedFolder(change)
    ? t("widget.renamed")
    : t(operation);
}

/** Both names of what was renamed, both folders of what was moved. */
export function FromTo({
  change,
  locale,
  only,
}: {
  change: Change;
  locale: CountryLanguage;
  /** Where the names already stand beside it. */
  only?: "folders";
}): JSX.Element | null {
  const { path, previousPath } = change;
  if (previousPath === null || previousPath === path) {
    return null;
  }
  const moved = changedFolder(change);
  if (!moved && only === "folders") {
    return null;
  }
  const [from, to] = moved
    ? [previousPath, path].map((one) => cortexFolderName(folderOf(one), locale))
    : [previousPath, path].map((one) => readableFileName(one, locale));
  return (
    <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
      {`${from} ${ARROW} ${to}`}
    </Span>
  );
}
