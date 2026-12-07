"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Li } from "next-vibe/ui/components/li";
import { Progress } from "next-vibe/ui/components/progress";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { type JSX, useRef, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { scopedTranslation } from "./i18n";

/** What one record's run of a bulk action returned. */
export type ResourceBulkResult = { ok: true } | { ok: false; reason: string };

/** A row action that can run without a form: its bound data is complete. */
export interface ResourceRowBulkAction {
  id: string;
  label: string;
  run: () => Promise<ResourceBulkResult>;
}

/** A bulk action over the selection and the rows it can run on. */
export interface ResourceBulkAction<TRow> {
  id: string;
  label: string;
  rows: readonly { row: TRow; run: () => Promise<ResourceBulkResult> }[];
}

export interface ResourceBulkOutcome<TRow> {
  row: TRow;
  result: ResourceBulkResult;
}

/**
 * Every action any selected row offers, in the order rows first offer it.
 * Rows that do not offer an action are left out of that action's run.
 */
export function collectResourceBulkActions<
  TRow extends { bulk?: readonly ResourceRowBulkAction[] },
>(rows: readonly TRow[]): ResourceBulkAction<TRow>[] {
  const actions = new Map<
    string,
    {
      id: string;
      label: string;
      rows: { row: TRow; run: () => Promise<ResourceBulkResult> }[];
    }
  >();
  for (const row of rows) {
    for (const action of row.bulk ?? []) {
      const entry = actions.get(action.id) ?? {
        id: action.id,
        label: action.label,
        rows: [],
      };
      entry.rows.push({ row, run: action.run });
      actions.set(action.id, entry);
    }
  }
  return [...actions.values()];
}

/**
 * Runs one record after another, so a failure never hides behind a burst of
 * parallel writes. `shouldStop` is read before each record.
 */
export async function runResourceBulkAction<TRow>(
  items: readonly { row: TRow; run: () => Promise<ResourceBulkResult> }[],
  onStep: (outcomes: readonly ResourceBulkOutcome<TRow>[]) => void,
  shouldStop: () => boolean,
): Promise<ResourceBulkOutcome<TRow>[]> {
  const outcomes: ResourceBulkOutcome<TRow>[] = [];
  for (const item of items) {
    if (shouldStop()) {
      break;
    }
    const result = await item.run().then(
      (value) => value,
      (error: Error): ResourceBulkResult => ({
        ok: false,
        reason: error.message,
      }),
    );
    outcomes.push({ row: item.row, result });
    onStep([...outcomes]);
  }
  return outcomes;
}

type Phase<TRow> =
  | { kind: "confirm" }
  | { kind: "running"; outcomes: readonly ResourceBulkOutcome<TRow>[] }
  | {
      kind: "done";
      outcomes: readonly ResourceBulkOutcome<TRow>[];
      stopped: boolean;
    };

/**
 * Confirm, progress and result summary of one bulk action, like Odoo's
 * server actions on a list selection.
 */
export function ResourceBulkDialog<
  TRow extends { key: string; title: string },
>({
  action,
  selectedCount,
  locale,
  onClose,
  onSettled,
}: {
  action: ResourceBulkAction<TRow>;
  selectedCount: number;
  locale: CountryLanguage;
  /** Closes the dialog; receives the keys that succeeded. */
  onClose: (succeeded: readonly string[]) => void;
  /** The run ended: the list reloads while the summary stays open. */
  onSettled: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const [phase, setPhase] = useState<Phase<TRow>>({ kind: "confirm" });
  const stop = useRef(false);
  const total = action.rows.length;
  const skipped = selectedCount - total;

  const start = async (): Promise<void> => {
    stop.current = false;
    setPhase({ kind: "running", outcomes: [] });
    const outcomes = await runResourceBulkAction(
      action.rows,
      (done) => setPhase({ kind: "running", outcomes: done }),
      () => stop.current,
    );
    setPhase({ kind: "done", outcomes, stopped: outcomes.length < total });
    onSettled();
  };
  const close = (): void => {
    if (phase.kind === "running") {
      return;
    }
    onClose(
      phase.kind === "done"
        ? phase.outcomes
            .filter(({ result }) => result.ok)
            .map(({ row }) => row.key)
        : [],
    );
  };

  const outcomes = phase.kind === "confirm" ? [] : phase.outcomes;
  const succeeded = outcomes.filter(({ result }) => result.ok).length;
  const failed = outcomes.flatMap(({ row, result }) =>
    result.ok ? [] : [{ row, reason: result.reason }],
  );
  const progress = t("bulkProgress", {
    done: number.format(outcomes.length),
    total: number.format(total),
  });

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <AlertDialogContent
        className="max-w-md gap-5"
        onEscapeKeyDown={(event) => {
          if (phase.kind === "running") {
            event.preventDefault();
          }
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base">
            {phase.kind === "done"
              ? t("bulkFinished", { action: action.label })
              : action.label}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {phase.kind === "confirm"
              ? t("bulkConfirm", { count: number.format(total) })
              : phase.kind === "running"
                ? t("bulkRunning", { count: number.format(total) })
                : t("selected", { count: number.format(total) })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {phase.kind === "confirm" && skipped > 0 && (
          <P className="text-sm text-muted-foreground">
            {t("bulkSkipped", { count: number.format(skipped) })}
          </P>
        )}

        {phase.kind !== "confirm" && (
          <Div className="flex flex-col gap-2">
            <Progress
              value={total === 0 ? 0 : (outcomes.length / total) * 100}
              getValueLabel={() => progress}
              className="h-1.5"
            />
            <Span
              className="text-sm tabular-nums text-muted-foreground"
              {...{ "aria-live": "polite", "aria-atomic": true }}
            >
              {phase.kind === "running" ? progress : undefined}
            </Span>
          </Div>
        )}

        {phase.kind === "done" && (
          <Div className="flex flex-col gap-3" data-bulk-summary="">
            <Div className="flex flex-row flex-wrap gap-x-5 gap-y-1 text-sm">
              <Span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2
                  className="size-4 text-success"
                  aria-hidden="true"
                />
                {t("bulkSucceeded", { count: number.format(succeeded) })}
              </Span>
              {failed.length > 0 && (
                <Span className="inline-flex items-center gap-1.5 font-medium text-destructive">
                  <AlertCircle className="size-4" aria-hidden="true" />
                  {t("bulkFailed", { count: number.format(failed.length) })}
                </Span>
              )}
              {phase.stopped && (
                <Span className="text-muted-foreground">
                  {t("bulkNotRun", {
                    count: number.format(total - outcomes.length),
                  })}
                </Span>
              )}
            </Div>
            {failed.length > 0 && (
              <Ul className="max-h-48 list-none divide-y overflow-y-auto rounded-md border text-sm">
                {failed.map(({ row, reason }) => (
                  <Li key={row.key} className="flex flex-col gap-0.5 px-3 py-2">
                    <Span className="font-medium">{row.title}</Span>
                    <Span className="text-muted-foreground [overflow-wrap:anywhere]">
                      {reason}
                    </Span>
                  </Li>
                ))}
              </Ul>
            )}
          </Div>
        )}

        <AlertDialogFooter className="gap-2">
          {phase.kind === "confirm" && (
            <>
              <Button type="button" variant="outline" onClick={close}>
                {t("bulkCancel")}
              </Button>
              <Button
                type="button"
                onClick={() => void start()}
                disabled={total === 0}
              >
                {t("bulkRun", { count: number.format(total) })}
              </Button>
            </>
          )}
          {phase.kind === "running" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                stop.current = true;
              }}
            >
              {t("bulkStop")}
            </Button>
          )}
          {phase.kind === "done" && (
            <Button type="button" onClick={close}>
              {t("bulkClose")}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
