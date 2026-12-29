/**
 * RevisionChanges: the git-style diff of one cortex-edit / cortex-write /
 * cortex-revert result plus its one-click revert.
 *
 * Owned by cortex-revert; the edit and write widgets embed it under their
 * result. Renders nothing for results stored before diffs existed.
 */

"use client";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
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
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Check } from "next-vibe/ui/components/icons/Check";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useMemo, useState } from "react";

import {
  type CortexDiff,
  type CortexDiffRow,
  cortexDiffRows,
} from "../../_shared/content-diff";
import { scopedTranslation as widgetTranslation } from "../../widget/i18n";
import revertDefinitions from "../definition";
import { scopedTranslation } from "../i18n";

/** Rows shown before "show full diff". */
const COLLAPSED_ROWS = 12;

type RevertState =
  | { kind: "idle" }
  | { kind: "done"; changed: boolean; forced: boolean; undoId: string | null }
  | { kind: "conflict"; message: string }
  | { kind: "error"; message: string };

const ROW_STYLE: Record<CortexDiffRow["kind"], string> = {
  add: "bg-green-500/10 text-green-800 dark:text-green-300",
  remove: "bg-red-500/10 text-red-800 dark:text-red-300",
  context: "text-foreground/80",
  hunk: "bg-muted/60 text-muted-foreground",
};

const MARKER: Record<CortexDiffRow["kind"], string> = {
  add: "+",
  remove: "-",
  context: " ",
  hunk: "",
};

/** Right-aligned line number cell text, blank for rows without one. */
function lineNumber(line: number | null | undefined): string {
  return `${`${line ?? ""}`.padStart(4)} `;
}

function DiffRow({ row }: { row: CortexDiffRow }): JSX.Element {
  return (
    <Div
      className={cn(
        "flex min-w-0 font-mono text-xs leading-5",
        ROW_STYLE[row.kind],
      )}
    >
      {/* Padded so terminals (no fixed widths) keep the columns apart. */}
      <Span className="w-9 shrink-0 select-none pr-1 text-right text-muted-foreground/70">
        {lineNumber(row.oldLine)}
      </Span>
      <Span className="w-9 shrink-0 select-none pr-2 text-right text-muted-foreground/70">
        {lineNumber(row.newLine)}
      </Span>
      <Span className="w-3 shrink-0 select-none">{MARKER[row.kind]}</Span>
      <Span className="min-w-0 flex-1 whitespace-pre-wrap break-all pr-2">
        {row.text.length > 0 ? row.text : " "}
      </Span>
    </Div>
  );
}

export function RevisionChanges({
  path,
  diff,
  revisionId,
}: {
  path: string;
  diff: CortexDiff | null | undefined;
  revisionId: string | null | undefined;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const revert = useApiMutation(revertDefinitions.POST, logger, user);

  const connected = useIsOnline();
  const { t: tw } = widgetTranslation.scopedT(locale);
  const [expanded, setExpanded] = useState(false);
  const [state, setState] = useState<RevertState>({ kind: "idle" });
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const rows = useMemo(() => (diff ? cortexDiffRows(diff) : []), [diff]);

  if (!diff && !revisionId) {
    return null;
  }

  const visibleRows = expanded ? rows : rows.slice(0, COLLAPSED_ROWS);
  const canRevert = Boolean(revisionId) && !user.isPublic;

  const run = async (
    id: string,
    force: boolean,
    isUndo: boolean,
  ): Promise<void> => {
    if (pending) {
      return;
    }
    setPending(true);
    try {
      const result = await revert.mutateAsync({
        requestData: { revisionId: id, force },
      });
      if (result.success) {
        setState(
          isUndo
            ? { kind: "idle" }
            : {
                kind: "done",
                changed: result.data.changed,
                forced: result.data.forced,
                undoId: result.data.newRevisionId ?? null,
              },
        );
      } else if (
        result.errorType.errorCode === ErrorResponseTypes.CONFLICT.errorCode
      ) {
        setState({ kind: "conflict", message: result.message });
      } else {
        setState({ kind: "error", message: result.message });
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <Div className="flex items-center gap-3 border-b px-3 py-2">
        {diff ? (
          <Div className="flex items-center gap-2 font-mono text-xs">
            <Span className="text-green-700 dark:text-green-400">
              {MARKER.add}
              {diff.added}
            </Span>
            <Span className="text-red-700 dark:text-red-400">
              {MARKER.remove}
              {diff.removed}
            </Span>
          </Div>
        ) : null}
        <Div className="flex-1" />
        {canRevert && revisionId && state.kind !== "done" ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={pending || !connected}
            title={connected ? undefined : tw("needsConnection")}
            onClick={() => void run(revisionId, false, false)}
            className="gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pending ? t("post.widget.reverting") : t("post.widget.revert")}
          </Button>
        ) : null}
      </Div>

      {diff && rows.length === 0 ? (
        <Span className="px-3 py-2 text-xs text-muted-foreground">
          {t("post.widget.noLineChanges")}
        </Span>
      ) : null}

      {visibleRows.length > 0 ? (
        <Div className="flex flex-col py-1">
          {visibleRows.map((row, index) => (
            <DiffRow key={`${index}-${row.kind}`} row={row} />
          ))}
        </Div>
      ) : null}

      {rows.length > COLLAPSED_ROWS ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => setExpanded((value) => !value)}
          className="rounded-none border-t"
        >
          {expanded
            ? t("post.widget.showLess")
            : t("post.widget.showAll", { count: rows.length })}
        </Button>
      ) : null}

      {diff?.truncated && (expanded || rows.length <= COLLAPSED_ROWS) ? (
        <Span className="border-t px-3 py-1.5 text-xs text-muted-foreground">
          {t("post.widget.truncated")}
        </Span>
      ) : null}

      {state.kind === "done" ? (
        <Div className="flex items-center gap-2 border-t bg-green-500/5 px-3 py-2">
          <Check className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
          <Span className="flex-1 text-xs">
            {!state.changed
              ? t("post.widget.alreadyReverted")
              : state.forced
                ? t("post.widget.revertedForced")
                : t("post.widget.reverted")}
          </Span>
          {state.undoId ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={pending || !connected}
              title={connected ? undefined : tw("needsConnection")}
              onClick={() => {
                if (state.undoId) {
                  void run(state.undoId, false, true);
                }
              }}
            >
              {t("post.widget.undoRevert")}
            </Button>
          ) : null}
        </Div>
      ) : null}

      {state.kind === "conflict" && revisionId ? (
        <Div className="flex flex-col gap-2 border-t bg-amber-500/5 px-3 py-2">
          <Div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <Div className="flex flex-col gap-0.5">
              <Span className="text-xs font-medium">
                {t("post.widget.conflictTitle")}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {t("post.widget.conflictDescription")}
              </Span>
            </Div>
          </Div>
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={pending || !connected}
            title={connected ? undefined : tw("needsConnection")}
            onClick={() => setConfirmOpen(true)}
            className="self-start"
          >
            {t("post.widget.restoreAnyway")}
          </Button>
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("post.widget.confirmTitle")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("post.widget.confirmDescription", { path })}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  {t("post.widget.confirmCancel")}
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    setConfirmOpen(false);
                    void run(revisionId, true, false);
                  }}
                >
                  {t("post.widget.confirmProceed")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Div>
      ) : null}

      {state.kind === "error" ? (
        <Span className="border-t bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {state.message}
        </Span>
      ) : null}
    </Div>
  );
}
