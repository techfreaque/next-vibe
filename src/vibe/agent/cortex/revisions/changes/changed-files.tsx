/** The files of one change: what happened to each, and a way to look at it. */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { readableFileName } from "../../_shared/file-name-link";
import { useFileOpener } from "../../_shared/file-opener";
import { scopedTranslation } from "../i18n";
import changesDefinitions, {
  type CortexChangesResponseOutput,
} from "./definition";

const ARROW = "→";

function namesOf(
  {
    path,
    previousPath,
  }: CortexChangesResponseOutput["changes"][number]["files"][number],
  nameOf: (path: string) => string,
): string {
  const name = nameOf(path);
  const before = previousPath ? nameOf(previousPath) : name;
  return before === name ? name : `${before} ${ARROW} ${name}`;
}

/** What happened to one file: its name, which opens it, and what was done. */
export function ChangedFile({
  file,
  className,
}: {
  file: CortexChangesResponseOutput["changes"][number]["files"][number];
  className?: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  // Inside Cortex the file itself opens, in a chat the version of this change.
  const opener = useFileOpener();
  const isCompared = opener !== null && opener.compared === file.revisionId;
  const openVersion = async (revisionId: string): Promise<void> => {
    const def = await import("../view/definition");
    navigation.push(def.default.GET, { data: { revisionId } });
  };
  return (
    <Div
      className={cn(
        "flex min-w-0 flex-wrap items-baseline gap-x-2",
        // The one that is shown beside the list.
        isCompared && "-mx-2 rounded-md bg-accent px-2 py-1",
      )}
    >
      <Button
        type="button"
        variant="link"
        size="unset"
        title={
          file.previousPath
            ? `${file.previousPath} ${ARROW} ${file.path}`
            : file.path
        }
        aria-pressed={opener?.compare ? isCompared : undefined}
        className={cn(
          "min-w-0 whitespace-normal text-left text-sm font-normal text-foreground [overflow-wrap:anywhere]",
          className,
        )}
        onClick={() => {
          if (opener?.compare) {
            opener.compare(file.revisionId);
          } else if (opener?.isGone(file.path)) {
            opener.openTrash();
          } else if (opener) {
            opener.open(file.path);
          } else {
            void openVersion(file.revisionId);
          }
        }}
      >
        {namesOf(
          file,
          (path) => opener?.nameOf(path) ?? readableFileName(path, locale),
        )}
      </Button>
      <Span className="shrink-0 text-xs text-muted-foreground">
        {t(file.operation)}
      </Span>
    </Div>
  );
}

export function ChangedFiles({
  change: { files, fileCount },
}: {
  change: CortexChangesResponseOutput["changes"][number];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <Div className="flex flex-col gap-1">
      {files.map((file) => (
        <ChangedFile key={file.revisionId} file={file} />
      ))}
      {fileCount > files.length ? (
        <Span className="text-xs text-muted-foreground">
          {t("widget.moreFiles", { count: fileCount - files.length })}
        </Span>
      ) : null}
    </Div>
  );
}

/** What an undo would take back, on its approval card. */
export function AskedUndo({
  changeId,
}: {
  changeId: string | undefined;
}): JSX.Element | null {
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const changes = useApiQuery({
    endpoint: changesDefinitions.GET,
    requestData: { changeId, limit: 1 },
    logger: useWidgetLogger(),
    user,
    options: { enabled: !user.isPublic && !!changeId },
  });
  const change = changes.data?.changes[0];
  if (!change) {
    return changes.isLoading ? <Skeleton className="h-24 w-full" /> : null;
  }
  return (
    <Div className="flex flex-col gap-3">
      <Span className="text-sm">{t("widget.askedUndo")}</Span>
      <ChangedFiles change={change} />
    </Div>
  );
}
