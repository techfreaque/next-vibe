/** The files of one change: what happened to each, and a way to look at it. */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import changesDefinitions, {
  type CortexChangesResponseOutput,
} from "./definition";

const ARROW = "→";

export function ChangedFiles({
  change: { files, fileCount },
}: {
  change: CortexChangesResponseOutput["changes"][number];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const navigation = useWidgetNavigation();
  const openVersion = async (revisionId: string): Promise<void> => {
    const def = await import("../view/definition");
    navigation.push(def.default.GET, { data: { revisionId } });
  };
  return (
    <Div className="flex flex-col gap-1">
      {files.map((file) => (
        <Div
          key={file.revisionId}
          className="flex flex-wrap items-center gap-2"
        >
          <StatusPill
            status={file.operation}
            label={t(file.operation)}
            variant="muted"
          />
          <Button
            type="button"
            variant="link"
            size="xs"
            className="h-auto min-w-0 justify-start whitespace-normal break-all px-0 text-left font-mono text-xs"
            onClick={() => {
              void openVersion(file.revisionId);
            }}
          >
            {file.previousPath
              ? `${file.previousPath} ${ARROW} ${file.path}`
              : file.path}
          </Button>
        </Div>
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
