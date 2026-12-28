"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import { readableFileName } from "../../_shared/file-name-link";
import { useFileOpener } from "../../_shared/file-opener";
import { RelativeDate } from "../../_shared/relative-date";
import { scopedTranslation } from "../i18n";
import { CORTEX_REVISION_SOURCE_LABELS } from "../source-labels";
import { UndoChangeButton } from "../undo/widget";
import { ChangedFile, ChangedFiles } from "./changed-files";
import type { CortexChangesResponseOutput } from "./definition";
import { groupChanges } from "./group-changes";

type Change = CortexChangesResponseOutput["changes"][number];

/** What changed, newest first. Edits of one file in a row are one entry. */
export function ChangeList({
  changes,
  limit,
}: {
  changes: readonly Change[];
  limit?: number;
}): JSX.Element {
  return (
    <Div className="flex flex-col">
      {groupChanges(changes)
        .slice(0, limit)
        .map(([newest, ...earlier]) => (
          <ChangeGroup
            key={newest.changeId}
            newest={newest}
            earlier={earlier}
          />
        ))}
    </Div>
  );
}

function ChangeGroup({
  newest,
  earlier,
}: {
  newest: Change;
  earlier: readonly Change[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const [open, setOpen] = useState(false);
  return (
    <Div className="flex flex-col border-b border-border/60 py-2.5 last:border-b-0">
      <ChangeRow change={newest} />
      {earlier.length > 0 ? (
        <Button
          type="button"
          variant="link"
          size="unset"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="self-start py-1 text-xs"
        >
          {t("widget.earlierChanges", { count: earlier.length })}
        </Button>
      ) : null}
      {open ? (
        <Div className="flex flex-col gap-2 border-l-2 pl-3">
          {earlier.map((change) => (
            <ChangeRow key={change.changeId} change={change} />
          ))}
        </Div>
      ) : null}
    </Div>
  );
}

/** The file and what was done to it, below that who and when, then the way back. */
function ChangeRow({ change }: { change: Change }): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const opener = useFileOpener();
  const [only] = change.fileCount === 1 ? change.files : [];
  const who =
    change.chatTitle ??
    change.taskName ??
    (change.source
      ? t(CORTEX_REVISION_SOURCE_LABELS[change.source])
      : t("widget.oneChange"));
  return (
    <Div className="flex min-w-0 flex-col">
      {only ? (
        <ChangedFile file={only} className="font-medium" />
      ) : (
        <ChangedFiles change={change} />
      )}
      <Div className="flex flex-wrap items-center gap-x-4">
        <RelativeDate
          at={change.changedAt}
          locale={locale}
          say={(when) => `${who}, ${when}`}
          className="text-xs text-muted-foreground [overflow-wrap:anywhere]"
        />
        {change.fileCount > 0 ? (
          <UndoChangeButton
            changeId={change.changeId}
            label={
              change.fileCount > 1
                ? t("widget.undoFiles", { count: change.fileCount })
                : t("widget.undoChange")
            }
            about={change.files
              .map(
                ({ path }) =>
                  opener?.nameOf(path) ?? readableFileName(path, locale),
              )
              .join(", ")}
          />
        ) : null}
      </Div>
    </Div>
  );
}
