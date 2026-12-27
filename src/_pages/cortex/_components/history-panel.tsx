"use client";

import { CORTEX_REVISION_LIMITS_PER_FILE } from "next-vibe/agent/cortex/revisions/constants";
import revisionsDefinitions from "next-vibe/agent/cortex/revisions/definition";
import { CortexRevisionSource } from "next-vibe/agent/cortex/revisions/enum";
import { scopedTranslation as revisionsScopedTranslation } from "next-vibe/agent/cortex/revisions/i18n";
import restoreDefinitions from "next-vibe/agent/cortex/revisions/restore/definition";
import viewDefinitions from "next-vibe/agent/cortex/revisions/view/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Check } from "next-vibe/ui/components/icons/Check";
import { History } from "next-vibe/ui/components/icons/History";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { X } from "next-vibe/ui/components/icons/X";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo, useState } from "react";

import { scopedTranslation } from "../i18n";
import { DiffView } from "./diff-view";
import { baseName } from "./workspace-types";

const ADDED = "+";
const REMOVED = "-";

interface HistoryPanelProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  path: string;
  /** The open tab has unsaved edits: a restore would overwrite them. */
  isDirty: boolean;
  onClose: () => void;
}

/**
 * Version history of one file (cortex-history), the selected version's
 * diffs (cortex-revision) and restore (cortex-restore). A restore refetches
 * the history and the open file through the endpoint's own onSuccess.
 */
export function HistoryPanel({
  locale,
  user,
  logger,
  path,
  isDirty,
  onClose,
}: HistoryPanelProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tr } = revisionsScopedTranslation.scopedT(locale);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const history = useEndpoint(
    revisionsDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { path },
          queryOptions: { staleTime: 0, refetchOnWindowFocus: false },
        },
      }),
      [path],
    ),
    logger,
    user,
  );
  const data = history.read?.data;
  const response = history.read?.response;

  return (
    <Div className="flex h-full min-h-0 flex-col">
      <Div className="flex h-10 shrink-0 items-center gap-2 border-b px-3">
        <History className="h-4 w-4 shrink-0 text-muted-foreground" />
        <Span className="min-w-0 flex-1 truncate text-sm font-medium">
          {t("workspace.history")}: {baseName(path)}
        </Span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onClose}
          aria-label={t("workspace.closeHistory")}
          title={t("workspace.closeHistory")}
        >
          <X className="h-4 w-4" />
        </Button>
      </Div>

      <Div className="min-h-0 flex-1 overflow-y-auto">
        {!data ? (
          response?.success === false ? (
            <Div className="p-3 text-xs text-destructive">
              {response.message}
            </Div>
          ) : (
            <Div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("workspace.loading")}
            </Div>
          )
        ) : (
          <Div className="flex flex-col gap-2 p-3">
            {!data.fileExists && (
              <Span className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs">
                {tr("widget.fileGone")}
              </Span>
            )}
            {data.revisions.length === 0 ? (
              <EmptyBlock
                icon={<History className="h-8 w-8" />}
                title={tr("widget.emptyTitle")}
                message={tr("widget.emptyMessage", {
                  perFile: CORTEX_REVISION_LIMITS_PER_FILE,
                })}
              />
            ) : (
              data.revisions.map((revision) => {
                const isSelected = selectedId === revision.revisionId;
                return (
                  <Div
                    key={revision.revisionId}
                    className={cn(
                      "rounded-md border",
                      isSelected ? "border-primary/50 bg-primary/5" : "",
                    )}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      aria-expanded={isSelected}
                      onClick={() =>
                        setSelectedId(isSelected ? null : revision.revisionId)
                      }
                      className="h-auto w-full flex-col items-start gap-1 px-3 py-2 text-left font-normal"
                    >
                      <Div className="flex w-full items-center gap-2">
                        <Span className="flex-1 truncate text-sm font-medium">
                          {new Date(revision.createdAt).toLocaleString(
                            stableIntlLocale(locale),
                          )}
                        </Span>
                        {revision.isCurrent ? (
                          <StatusPill
                            status="current"
                            label={tr("widget.current")}
                            variant="success"
                          />
                        ) : null}
                      </Div>
                      <Div className="flex w-full flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {revision.source ? (
                          <Span>
                            {revision.source === CortexRevisionSource.AI
                              ? tr("widget.byAi")
                              : tr("widget.byUser")}
                          </Span>
                        ) : null}
                        {revision.operation ? (
                          <StatusPill
                            status={revision.operation}
                            label={tr(revision.operation)}
                            variant="muted"
                          />
                        ) : null}
                        {revision.added !== null &&
                        revision.removed !== null ? (
                          <Span className="font-mono">
                            <Span className="text-green-700 dark:text-green-400">
                              {ADDED}
                              {revision.added}
                            </Span>{" "}
                            <Span className="text-red-700 dark:text-red-400">
                              {REMOVED}
                              {revision.removed}
                            </Span>
                          </Span>
                        ) : null}
                      </Div>
                    </Button>
                    {isSelected && (
                      <VersionDetail
                        key={revision.revisionId}
                        locale={locale}
                        user={user}
                        logger={logger}
                        revisionId={revision.revisionId}
                        isDirty={isDirty}
                      />
                    )}
                  </Div>
                );
              })
            )}
          </Div>
        )}
      </Div>
    </Div>
  );
}

type RestoreState =
  | { kind: "idle" }
  | { kind: "pending" }
  | { kind: "done"; changed: boolean }
  | { kind: "error"; message: string };

function VersionDetail({
  locale,
  user,
  logger,
  revisionId,
  isDirty,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  revisionId: string;
  isDirty: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tr } = revisionsScopedTranslation.scopedT(locale);
  const [confirm, setConfirm] = useState<"after" | "before" | null>(null);
  const [restoreState, setRestoreState] = useState<RestoreState>({
    kind: "idle",
  });
  const [showContent, setShowContent] = useState(false);

  const view = useEndpoint(
    viewDefinitions,
    useMemo(
      () => ({
        read: {
          initialState: { revisionId },
          queryOptions: { staleTime: 0, refetchOnWindowFocus: false },
        },
      }),
      [revisionId],
    ),
    logger,
    user,
  );
  const restore = useApiMutation(
    restoreDefinitions.POST,
    logger,
    user,
    restoreDefinitions.POST.options?.mutationOptions ?? {},
  );

  const value = view.read?.data;
  const response = view.read?.response;

  if (!value) {
    return response?.success === false ? (
      <Div className="px-3 pb-3 text-xs text-destructive">
        {response.message}
      </Div>
    ) : (
      <Div className="flex items-center gap-2 px-3 pb-3 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        {t("workspace.loading")}
      </Div>
    );
  }

  const date = new Date(value.createdAt).toLocaleString(
    stableIntlLocale(locale),
  );
  const runRestore = async (beforeChange: boolean): Promise<void> => {
    setRestoreState({ kind: "pending" });
    const result = await restore.mutateAsync({
      requestData: { revisionId, beforeChange },
    });
    setRestoreState(
      result.success
        ? { kind: "done", changed: result.data.changed }
        : { kind: "error", message: result.message },
    );
  };
  const pending = restoreState.kind === "pending";

  return (
    <Div className="flex flex-col gap-3 border-t px-3 py-3">
      <Div className="flex flex-col gap-1.5">
        <Span className="text-xs font-medium text-muted-foreground">
          {t("workspace.restoreDiff")}
        </Span>
        {value.isCurrent ? (
          <Span className="text-xs italic text-muted-foreground">
            {tr("widget.sameAsCurrent")}
          </Span>
        ) : (
          <DiffView
            diff={value.currentDiff}
            emptyLabel={t("workspace.noDiff")}
            truncatedLabel={t("workspace.diffTruncated")}
          />
        )}
      </Div>

      <Div className="flex flex-col gap-1.5">
        <Span className="text-xs font-medium text-muted-foreground">
          {t("workspace.changeDiff")}
        </Span>
        <DiffView
          diff={value.changeDiff}
          emptyLabel={t("workspace.noDiff")}
          truncatedLabel={t("workspace.diffTruncated")}
        />
      </Div>

      {restoreState.kind === "done" ? (
        <Div className="flex items-center gap-2 rounded-md border border-green-500/30 bg-green-500/5 px-2 py-1.5">
          <Check className="h-3.5 w-3.5 shrink-0 text-green-600 dark:text-green-400" />
          <Span className="text-xs">
            {restoreState.changed
              ? tr("widget.restored")
              : tr("widget.alreadyCurrent")}
          </Span>
        </Div>
      ) : null}
      {restoreState.kind === "error" ? (
        <Span className="text-xs text-destructive">{restoreState.message}</Span>
      ) : null}
      {isDirty ? (
        <Span className="text-xs text-amber-700 dark:text-amber-400">
          {t("workspace.unsavedBeforeRestore")}
        </Span>
      ) : null}

      <Div className="flex flex-wrap gap-2">
        {value.isCurrent ? null : (
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={pending || isDirty}
            onClick={() => setConfirm("after")}
            className="gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pending ? tr("widget.restoring") : tr("widget.restore")}
          </Button>
        )}
        {value.changeDiff ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={pending || isDirty}
            onClick={() => setConfirm("before")}
            className="gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {tr("widget.restoreBefore")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => setShowContent((shown) => !shown)}
        >
          {showContent ? tr("widget.hideContent") : tr("widget.showContent")}
        </Button>
      </Div>

      {showContent ? (
        value.content.length > 0 ? (
          <Pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-md border bg-muted/20 p-3 font-mono text-xs">
            {value.content}
          </Pre>
        ) : (
          <Span className="text-xs italic text-muted-foreground">
            {tr("widget.emptyContent")}
          </Span>
        )
      ) : null}

      <AlertDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirm(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === "before"
                ? tr("widget.confirmBeforeTitle")
                : tr("widget.confirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "before"
                ? tr("widget.confirmBeforeDescription", {
                    path: value.responsePath,
                    date,
                  })
                : tr("widget.confirmDescription", {
                    path: value.responsePath,
                    date,
                  })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("widget.confirmCancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const beforeChange = confirm === "before";
                setConfirm(null);
                void runRestore(beforeChange);
              }}
            >
              {tr("widget.confirmProceed")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Div>
  );
}
