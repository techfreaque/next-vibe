/**
 * What a restore would change, on the approval card of cortex-restore and
 * cortex-revert: the file, and its lines, instead of the id of a version.
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { useApprovalDetailsReady } from "next-vibe/execute-tool/approval-target";
import { Div } from "next-vibe/ui/components/div";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import { reverseCortexDiff } from "../../_shared/content-diff";
import { RevisionChanges } from "../../revert/widget/revision-changes";
import { scopedTranslation } from "../i18n";
import viewDefinitions from "../view/definition";

export function AskedVersion({
  revisionId,
  beforeChange,
}: {
  revisionId: string | undefined;
  beforeChange: boolean;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const view = useApiQuery({
    endpoint: viewDefinitions.GET,
    requestData: { revisionId: revisionId ?? "" },
    logger,
    user,
    options: { enabled: !user.isPublic && !!revisionId },
  });
  useApprovalDetailsReady(
    Boolean(view.data) && !view.isFetching && !view.error,
  );
  if (!view.data) {
    return view.error || !revisionId ? null : (
      <Skeleton className="h-24 w-full" />
    );
  }
  const { responsePath: path, createdAt, changeDiff, currentDiff } = view.data;
  const date = new Date(createdAt).toLocaleString(stableIntlLocale(locale));
  return (
    <Div className="flex flex-col gap-3">
      <Span className="text-sm">
        {beforeChange
          ? t("widget.confirmBeforeDescription", { path, date })
          : t("widget.confirmDescription", { path, date })}
      </Span>
      <RevisionChanges
        path={path}
        diff={
          beforeChange && changeDiff
            ? reverseCortexDiff(changeDiff)
            : beforeChange
              ? null
              : currentDiff
        }
        revisionId={null}
      />
    </Div>
  );
}
