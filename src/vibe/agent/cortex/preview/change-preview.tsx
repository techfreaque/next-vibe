/**
 * ChangePreview: what an approval would do, on the card of the tool that asks.
 *
 * The edit, write, delete and move widgets render it while the user is being
 * asked, above the fields of the call. It reads the files as they are now, so
 * it shows the same lines the result will show after the save.
 */

"use client";

import {
  useApprovalDetailsReady,
  useApprovalTarget,
} from "next-vibe/execute-tool/approval-target";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, type ReactNode, useState } from "react";

import { shownPath } from "../_shared/roots";
import { RevisionChanges } from "../revert/widget/revision-changes";
import previewDefinitions, {
  type CortexPreviewRequestOutput,
  type CortexPreviewResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

/** File names shown before "show all". */
const COLLAPSED_FILES = 8;

function Notice({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <Span className="text-sm">{children}</Span>
    </Div>
  );
}

function FileList({
  label,
  files,
  fileCount,
}: {
  label: string;
  files: readonly string[];
  fileCount: number;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? files : files.slice(0, COLLAPSED_FILES);
  return (
    <Div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <Span className="border-b px-3 py-2 text-sm font-medium">{label}</Span>
      <Div className="flex flex-col px-3 py-2">
        {shown.map((file) => (
          <Span key={file} className="break-all font-mono text-xs leading-6">
            {file}
          </Span>
        ))}
      </Div>
      {(expanded || files.length <= COLLAPSED_FILES) &&
      fileCount > files.length ? (
        <Span className="border-t px-3 py-1.5 text-xs text-muted-foreground">
          {t("post.widget.more", { count: fileCount - files.length })}
        </Span>
      ) : null}
      {files.length > COLLAPSED_FILES ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => setExpanded((value) => !value)}
          className="rounded-none border-t"
        >
          {expanded
            ? t("post.widget.showLess")
            : t("post.widget.showAll", { count: fileCount })}
        </Button>
      ) : null}
    </Div>
  );
}

/** One answer of cortex-preview. */
export function ChangePreviewResult({
  change,
  to,
  result,
}: {
  change: CortexPreviewRequestOutput["change"];
  to?: string | undefined;
  result: CortexPreviewResponseOutput;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const {
    responsePath,
    files,
    fileCount,
    isNew,
    diff,
    problem,
    deleteEligibility,
    responseInstance: instance,
  } = result;
  const takesFiles = change === "delete" || change === "move";
  return (
    <Div className="flex flex-col gap-3" data-testid="cortex-change-preview">
      <Div className="flex flex-wrap items-center gap-2">
        <Span className="min-w-0 break-all font-mono text-sm font-medium">
          {responsePath}
        </Span>
        {change === "move" && to ? (
          <>
            <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
            <Span className="min-w-0 break-all font-mono text-sm font-medium">
              {shownPath(to)}
            </Span>
          </>
        ) : null}
        {isNew ? (
          <Span className="text-xs text-muted-foreground">
            {t("post.widget.newFile")}
          </Span>
        ) : null}
        {instance ? (
          <Span className="text-xs text-muted-foreground">
            {t("post.widget.onInstance", { instance })}
          </Span>
        ) : null}
      </Div>
      {problem ? (
        <Notice>
          {t(`post.problems.${problem}`, { instance: instance ?? "" })}
        </Notice>
      ) : null}
      {deleteEligibility ? (
        <Span className="text-sm">
          {t(`post.eligibility.${deleteEligibility.status}`)}
        </Span>
      ) : null}
      {deleteEligibility?.protection ? (
        <Notice>
          {t(`post.protection.${deleteEligibility.protection.mode}`, {
            path: deleteEligibility.protection.path,
          })}
        </Notice>
      ) : null}
      {takesFiles && fileCount > 0 ? (
        <FileList
          label={t(
            change === "delete"
              ? "post.widget.deleteCount"
              : "post.widget.moveCount",
            { count: fileCount },
          )}
          files={files}
          fileCount={fileCount}
        />
      ) : null}
      {!takesFiles && !problem ? (
        diff ? (
          <RevisionChanges path={responsePath} diff={diff} revisionId={null} />
        ) : (
          <Span className="text-sm text-muted-foreground">
            {t("post.widget.unchanged")}
          </Span>
        )
      ) : null}
    </Div>
  );
}

function RequestedChange({
  request,
}: {
  request: CortexPreviewRequestOutput;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const { instanceId, threadId } = useApprovalTarget();
  const preview = useApiQuery({
    endpoint: previewDefinitions.POST,
    requestData: { ...request, instanceId, threadId },
    logger,
    user,
    options: { enabled: !user.isPublic, staleTime: 0 },
  });
  const deletion = preview.data?.deleteEligibility?.status;
  useApprovalDetailsReady(
    Boolean(preview.data) &&
      !preview.data?.problem &&
      !preview.isFetching &&
      !preview.error &&
      (deletion === undefined ||
        deletion === "eligible" ||
        deletion === "confirmationRequired"),
  );
  if (preview.data) {
    return (
      <ChangePreviewResult
        change={request.change}
        to={request.to}
        result={preview.data}
      />
    );
  }
  return preview.error ? (
    <Notice>{t("post.widget.failed")}</Notice>
  ) : (
    <Skeleton className="h-24 w-full" />
  );
}

/**
 * The fields of a call, and before them, while the user is asked to approve
 * it, what it changes. The fields then stay folded: the change is what counts.
 */
export function AskedFields({
  change,
  children,
}: {
  change: ReactNode;
  children: ReactNode;
}): JSX.Element {
  const { waiting: asking } = useApprovalTarget();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const [open, setOpen] = useState(false);
  if (!asking || change === null) {
    return <>{children}</>;
  }
  return (
    <Div className="flex flex-col gap-3">
      {change}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? t("post.widget.hide") : t("post.widget.adjust")}
      </Button>
      {open ? children : null}
    </Div>
  );
}

/** `AskedFields` for a call that names the file it changes. */
export function ApprovalFields({
  request,
  children,
}: {
  request: CortexPreviewRequestOutput;
  children: ReactNode;
}): JSX.Element {
  useApprovalDetailsReady(Boolean(request.path));
  return (
    <AskedFields
      change={request.path ? <RequestedChange request={request} /> : null}
    >
      {children}
    </AskedFields>
  );
}
