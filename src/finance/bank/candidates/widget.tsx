"use client";

import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { AutocompleteField } from "next-vibe/ui/components/autocomplete-field";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Kbd } from "next-vibe/ui/components/kbd";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as frameworkCopy } from "next-vibe/unified-ui/hooks/i18n";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useToolTrail } from "next-vibe/unified-ui/templates/control-panel/context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";
import type { z } from "zod";

import { accountOptions } from "@/chart-of-accounts/account/account-field";
import { everydayCosts } from "@/chart-of-accounts/account/everyday-costs/everyday-costs";
import accountsDefinition from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { scopedTranslation as accountCopy } from "@/chart-of-accounts/i18n";
import { pickOwnerDrawingAccount } from "@/chart-of-accounts/shared/owner-equity";
import { refreshBankLines } from "@/finance/document-cache";
import { billDateToday } from "@/payment/bill/create/dates";

import followupDefinition from "../followup/definition";
import listDefinition from "../list/definition";
import matchDefinition from "../match/definition";
import { BankPageHeader } from "../shared/page-header";
import type { matchReasonSchema } from "../shared/schemas";
import splitDefinition from "../split/definition";
import { formatStatementMoney } from "../statement/display";
import type definition from "./definition";
import type { BankCandidatesResponse } from "./definition";

type MatchReason = z.infer<typeof matchReasonSchema>;

export function BankCandidatesWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const form = useWidgetForm<typeof definition.GET>();
  const companyId = form.watch("companyId");
  const lineId = form.watch("lineId");
  const read = useWidgetEndpointMutations()?.read;
  const loadingLine = Boolean(lineId && (read?.isLoading || read?.isFetching));
  const previousTool = useToolTrail()?.items.at(-1);
  const backToList =
    previousTool?.id === endpointToUrlSegment(listDefinition.GET)
      ? previousTool.onClick
      : undefined;

  const openBankLines = (): void => {
    void import("../list/definition").then(({ default: routes }) =>
      push(routes.GET, { data: { companyId } }),
    );
  };

  if (!data) {
    return (
      <WidgetShell layout="page">
        <BankPageHeader
          title={t("candidates.title")}
          subtitle={t("candidates.description")}
        />
        {loadingLine && <LoadingBlock message={t("ui.review")} />}
        {interactive && !loadingLine && (
          <EmptyBlock
            size="compact"
            className="rounded-lg border border-dashed"
            title={t("ui.pickLineTitle")}
            message={t("ui.pickLineHint")}
            action={{
              label: t("ui.listAction"),
              onClick: openBankLines,
              variant: "outline",
            }}
          />
        )}
        <FormAlertWidget field={{}} />
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <BankPageHeader title={t("fields.line")} onBack={backToList} />
      <ReconcileLine
        data={data}
        interactive={interactive}
        showListLink={!backToList}
      />
    </WidgetShell>
  );
}

type Candidates = BankCandidatesResponse;
type Suggestion = {
  /** What confirming books on top of the link: bank fee, rate difference. */
  adjustments?: string[];
  key: string;
  title: string;
  subtitle: string;
  amount?: string;
  reasons: readonly MatchReason[];
  confirm?:
    | { kind: "journal"; id: string }
    | { kind: "document"; type: "invoice" | "bill"; id: string };
};

/** The list filter of lines still waiting for a match. */
const openStatus: "open" | "matched" | "all" = "open";
const allStatements = "all" as const;

/** One bank line at a time: the best match preselected with why, one key to confirm. */
function ReconcileLine({
  data,
  interactive,
  showListLink,
}: {
  data: Candidates;
  interactive: boolean;
  showListLink: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const reread = useWidgetEndpointMutations()?.read?.refetch;
  const advance = form.watch("advance");
  const { t: accountT } = accountCopy.scopedT(locale);
  const { t: frameworkT } = frameworkCopy.scopedT(locale);
  const { statementLine } = data;
  const companyId = data.selectedCompanyId;
  const accountId = statementLine.accountId;
  const matched = Boolean(data.matchedJournalLineId || data.matchedAt);
  const canAct = interactive && data.canMatch && !matched;
  const hasAccountSplit = data.splits?.some(
    ({ targetType }) => targetType === "account",
  );
  const matchMutation = useApiMutation(matchDefinition.POST, logger, user);
  const splitMutation = useApiMutation(splitDefinition.POST, logger, user);
  const releaseMutation = useApiMutation(followupDefinition.POST, logger, user);
  const [undoing, setUndoing] = useState(false);
  const busy = matchMutation.isPending || splitMutation.isPending || undoing;
  const [releasing, setReleasing] = useState(false);
  const [settled, setSettled] = useState<{
    id: string;
    text: string;
    kind: "saved" | "undone";
  }>();
  const [error, setError] = useState<string>();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [picked, setPicked] = useState<{ line: string; key: string }>();
  const [othersFor, setOthersFor] = useState<string>();
  const [account, setAccount] = useState<{ line: string; id: string }>();
  const queueOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          accountId,
          status: openStatus,
          statementId: allStatements,
          page: 1,
        },
        queryOptions: { enabled: interactive && Boolean(accountId) },
        formOptions: { persistForm: false },
      },
    }),
    [companyId, accountId, interactive],
  );
  const queue = useEndpoint(listDefinition, queueOptions, logger, user).read;
  const ledgerOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId, postableOnly: true, page: 1, pageSize: 200 },
        queryOptions: {
          enabled: canAct || Boolean(interactive && hasAccountSplit),
        },
        formOptions: { persistForm: false },
      },
    }),
    [companyId, canAct, interactive, hasAccountSplit],
  );
  const ledger = useEndpoint(
    accountsDefinition,
    ledgerOptions,
    logger,
    user,
  ).read;
  const outgoing = Number(statementLine.amount) < 0;
  // Money out is mostly a cost, money in mostly income: those come first.
  const usualType = outgoing ? AccountType.EXPENSE : AccountType.REVENUE;
  const bookable = (ledger?.data?.accounts ?? []).filter(
    (row) =>
      row.companyId === companyId &&
      row.isActive &&
      row.isPostable &&
      row.id !== accountId &&
      row.subtype !== AccountSubtype.BANK,
  );
  const drawing = pickOwnerDrawingAccount(bookable);
  const accountQueue =
    queue?.data?.selectedAccountId === accountId &&
    queue?.data?.selectedCompanyId === companyId
      ? queue?.data
      : undefined;
  const total = accountQueue?.reconciliationStatus?.totalLines ?? 0;
  const done = accountQueue?.reconciliationStatus?.matchedLines ?? 0;
  const next = accountQueue?.lines.find(
    (line) => line.id !== statementLine.id && !skipped.includes(line.id),
  );
  const amount = formatStatementMoney(
    statementLine.amount,
    statementLine.currency,
    locale,
  );
  const lineName = `${statementLine.counterparty || statementLine.description || t("fields.line")}, ${amount}`;
  const allSuggestions: Suggestion[] = [
    ...data.matches.map((row): Suggestion => ({
      key: `journal-${row.id}`,
      title: row.description || row.entryNumber,
      subtitle: [formatDocDate(row.journalDate, locale), row.entryNumber].join(
        " · ",
      ),
      reasons: row.reasons ?? (row.kind === "exact" ? ["amount"] : []),
      adjustments: [
        ...(row.fee
          ? [
              `${t("statement.columns.feeAmount")}: ${formatMoney(row.fee, statementLine.currency, locale)}`,
            ]
          : []),
        ...(row.fx
          ? [
              `${t("adjustment.fxDifference")}: ${formatMoney(row.fx, statementLine.currency, locale)}`,
            ]
          : []),
      ],
      confirm: { kind: "journal", id: row.id },
    })),
    ...(data.documentCandidates ?? []).map((doc): Suggestion => ({
      key: `${doc.documentType}-${doc.id}`,
      title: `${t(`split.types.${doc.documentType}`)} ${doc.documentNumber}`,
      subtitle: doc.counterpartyName,
      amount: formatStatementMoney(doc.openAmount, doc.currency, locale),
      reasons: doc.reasons ?? [],
      confirm: (doc.reasons ?? []).includes("amount")
        ? {
            kind: "document",
            type: doc.documentType,
            id: doc.id,
          }
        : undefined,
    })),
  ];
  // A date close by says nothing on its own: only what shares the amount, the
  // reference or the name counts as a suggestion.
  const fitting = allSuggestions.filter(
    ({ confirm, reasons }) =>
      confirm !== undefined || reasons.some((reason) => reason !== "date"),
  );
  const showOthers = othersFor === statementLine.id;
  const suggestions = showOthers ? allSuggestions : fitting.slice(0, 6);
  const suggestedBookTo =
    outgoing && canAct && fitting.length === 0
      ? everydayCosts(bookable, locale).accountFor(
          [statementLine.description, statementLine.counterparty].join(" "),
        )
      : undefined;
  const bookTo =
    account?.line === statementLine.id ? account.id : suggestedBookTo;
  const bookingOptions = accountOptions(
    bookable,
    [usualType],
    locale,
    false,
    outgoing ? "cost" : undefined,
  ).map((option) => ({ ...option, selectedLabel: option.label }));
  const otherCount = allSuggestions.length - suggestions.length;
  const selectedKey =
    picked?.line === statementLine.id ? picked.key : suggestions[0]?.key;
  const selected = suggestions.find(({ key }) => key === selectedKey);
  const card = useRef<DivRefObject>(null);
  const resultNotice = useRef<DivRefObject>(null);
  const currentLineId = statementLine.id;
  // Each new line takes the keyboard, so Enter confirms without a click.
  useEffect(() => {
    if (currentLineId) {
      card.current?.focus?.({ preventScroll: true });
    }
  }, [currentLineId]);
  const currentResult = settled?.id === currentLineId ? settled : undefined;
  const showCurrentResult =
    currentResult && (currentResult.kind === "saved" ? matched : !matched)
      ? currentResult
      : undefined;
  useEffect(() => {
    if (showCurrentResult) {
      resultNotice.current?.focus?.();
    }
  }, [showCurrentResult]);

  const goTo = (lineId: string | undefined): void => {
    setError(undefined);
    if (!lineId) {
      return;
    }
    form.setValue("lineId", lineId, { shouldDirty: true });
    onSubmit?.();
  };
  const settle = async (
    result: { success: true } | { success: false; message: string },
    text: string,
  ): Promise<void> => {
    if (!result.success) {
      setError(result.message);
      return;
    }
    setSettled({ id: statementLine.id, text, kind: "saved" });
    await queue?.refetch();
    void refreshBankLines(logger);
    if (advance && next) {
      goTo(next.id);
    } else {
      onSubmit?.();
    }
  };
  const confirm = async (): Promise<void> => {
    if (
      !canAct ||
      busy ||
      currentResult?.kind === "saved" ||
      !selected?.confirm
    ) {
      return;
    }
    const target = selected.confirm;
    await settle(
      target.kind === "journal"
        ? await matchMutation.mutateAsync({
            requestData: {
              companyId,
              lineId: statementLine.id,
              journalLineId: target.id,
              confirm: true,
            },
          })
        : await splitMutation.mutateAsync({
            requestData: {
              companyId,
              lineId: statementLine.id,
              confirm: true,
              allocations: [
                {
                  targetType: target.type,
                  targetId: target.id,
                  amount: statementLine.amount,
                },
              ],
            },
          }),
      t("reconcile.linked", { line: lineName, target: selected.title }),
    );
  };
  const book = async (
    targetId: string | undefined,
    privateUse: boolean,
  ): Promise<void> => {
    if (!canAct || busy || currentResult?.kind === "saved" || !targetId) {
      return;
    }
    await settle(
      await splitMutation.mutateAsync({
        requestData: {
          companyId,
          lineId: statementLine.id,
          confirm: true,
          allocations: [
            {
              targetType: "account",
              targetId,
              amount: statementLine.amount,
              description: privateUse
                ? t("reconcile.privateDescription")
                : (statementLine.counterparty ?? undefined),
            },
          ],
        },
      }),
      t("reconcile.booked", {
        line: lineName,
        target:
          bookingOptions.find(({ value }) => value === targetId)?.label ??
          bookable.find(({ id }) => id === targetId)?.name ??
          t("reconcile.ownerDrawings"),
      }),
    );
  };
  const openSplit = (): void => {
    void import("../split/definition").then(({ default: routes }) =>
      push(routes.POST, {
        renderInModal: false,
        popNavigationOnSuccess: 1,
        data: { companyId, lineId: statementLine.id },
      }),
    );
  };
  const draftBill = (): void => {
    void import("../followup/definition").then(({ default: routes }) =>
      push(routes.POST, {
        data: {
          companyId,
          lineId: statementLine.id,
          action: "draft",
        },
      }),
    );
  };
  const undo = async (): Promise<void> => {
    if (undoing) {
      return;
    }
    setUndoing(true);
    const result = await releaseMutation.mutateAsync({
      requestData: {
        companyId,
        lineId: statementLine.id,
        action: "release",
        expectedJournalLineId: data.matchedJournalLineId ?? undefined,
        expectedMatchedAt: data.matchedAt ?? undefined,
        reverseDate: billDateToday().toISOString().slice(0, 10),
        reason: t("reconcile.undoReason"),
        confirm: true,
      },
    });
    if (!result.success) {
      setReleasing(false);
      setUndoing(false);
      setError(result.message);
      return;
    }
    setError(undefined);
    setSettled({
      id: statementLine.id,
      text: t("reconcile.undone", { line: lineName }),
      kind: "undone",
    });
    await Promise.all([queue?.refetch(), reread?.()]);
    void refreshBankLines(logger);
    if (!reread) {
      onSubmit?.();
    }
    setReleasing(false);
    setUndoing(false);
  };
  const openEntry = (entryId: string): void => {
    void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
      ({ default: entry }) => push(entry.GET, { urlPathParams: { entryId } }),
    );
  };
  const release = (): void => {
    void import("../followup/definition").then(({ default: routes }) =>
      push(routes.POST, {
        data: {
          companyId,
          lineId: statementLine.id,
          action: "release",
          expectedJournalLineId: data.matchedJournalLineId ?? undefined,
          expectedMatchedAt: data.matchedAt ?? undefined,
        },
      }),
    );
  };
  const createDrawingAccount = (): void => {
    void import("@/chart-of-accounts/account/create/definition").then((m) =>
      push(m.default.POST, {
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => {
          void ledger?.refetch();
        },
        data: {
          companyId,
          type: AccountType.EQUITY,
          subtype: AccountSubtype.OTHER,
          name: t("reconcile.ownerDrawings"),
        },
      }),
    );
  };
  const skip = (): void => {
    setSkipped((ids) => [...ids, statementLine.id]);
    goTo(next?.id);
  };
  const move = (step: number): void => {
    const index = suggestions.findIndex(({ key }) => key === selectedKey);
    const target = suggestions[index + step];
    if (target) {
      setPicked({ line: statementLine.id, key: target.key });
    }
  };

  const othersButton = otherCount > 0 && (
    <Button
      type="button"
      variant="link"
      className="h-auto justify-start self-start px-0"
      onClick={() => setOthersFor(statementLine.id)}
    >
      {t("reconcile.others", { count: otherCount })}
    </Button>
  );
  const skipButton = (
    <Button
      type="button"
      variant="ghost"
      className="min-h-11"
      aria-label={t("reconcile.skip")}
      disabled={busy || !next}
      onClick={skip}
    >
      {t("reconcile.skip")}
      <Kbd className="ms-2 hidden rounded border px-1.5 text-xs @md:inline-flex">
        N
      </Kbd>
    </Button>
  );

  return (
    <Div className="flex min-w-0 flex-col gap-4">
      {accountId && total > 0 && (
        <Div className="flex flex-col gap-2">
          <Div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <Span className="tabular-nums">
              {t("workList.overview", { open: total - done, done, total })}
            </Span>
            {interactive && showListLink && (
              <Button
                type="button"
                variant="link"
                className="h-auto px-0"
                onClick={() =>
                  push(listDefinition.GET, {
                    data: {
                      companyId,
                      accountId,
                      status: openStatus,
                      statementId: allStatements,
                    },
                  })
                }
              >
                {t("reconcile.list")}
              </Button>
            )}
          </Div>
          {advance && (
            <ProgressBlock
              value={done}
              max={total}
              showPercentage={false}
              variant={done >= total ? "success" : "default"}
            />
          )}
        </Div>
      )}
      {settled && settled.id !== statementLine.id && (
        <ResultBanner variant="success" title={settled.text}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => goTo(settled.id)}
          >
            {t("reconcile.show")}
          </Button>
        </ResultBanner>
      )}
      <AlertDialog
        open={releasing}
        onOpenChange={(open) => {
          if (!undoing) {
            setReleasing(open);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("adjustment.release")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("reconcile.undoHint", { line: lineName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>
              {frameworkT("widgets.endpointRenderer.cancel")}
            </AlertDialogCancel>
            <Button type="button" disabled={busy} onClick={() => void undo()}>
              {t(undoing ? "reconcile.undoing" : "adjustment.release")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Div
        ref={card}
        tabIndex={canAct ? 0 : undefined}
        data-reconcile-line={statementLine.id}
        aria-keyshortcuts={canAct ? "Enter ArrowUp ArrowDown P S N" : undefined}
        onKeyDown={(event) => {
          if (
            !canAct ||
            event.target.closest?.(
              "input, textarea, select, button, [role='combobox'], [role='option']",
            ) ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey
          ) {
            return;
          }
          const key = event.key.toLowerCase();
          const actions: Record<string, () => void> = {
            enter: () => void confirm(),
            arrowdown: () => move(1),
            arrowup: () => move(-1),
            p: () => void book(drawing?.id, true),
            s: openSplit,
            n: skip,
          };
          const action = actions[key];
          if (action) {
            event.preventDefault();
            action();
          }
        }}
        className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring @md:p-6"
      >
        <Div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <Div className="min-w-0 space-y-1">
            <P className="text-lg font-semibold break-words">
              {statementLine.counterparty ||
                statementLine.description ||
                t("fields.line")}
            </P>
            {statementLine.description &&
              statementLine.description !== statementLine.counterparty && (
                <P className="break-words text-sm text-muted-foreground">
                  {statementLine.description}
                </P>
              )}
            <P className="text-xs text-muted-foreground">
              {formatDocDate(statementLine.bookedDate, locale)}
            </P>
          </Div>
          <P
            className={cn(
              "text-2xl font-semibold tabular-nums",
              !outgoing && "text-success",
            )}
          >
            {amount}
          </P>
        </Div>
        {showCurrentResult && (
          <Div ref={resultNotice} tabIndex={-1} aria-live="polite">
            <ResultBanner variant="success" title={showCurrentResult.text} />
          </Div>
        )}
        {matched ? (
          <Div className="flex flex-col gap-3">
            {!showCurrentResult && (
              <ResultBanner variant="success" title={t("ui.alreadyMatched")} />
            )}
            {data.linkedEntry && (
              <Div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <Span className="min-w-0 [overflow-wrap:anywhere]">
                  {t("reconcile.linkedTo", {
                    entry: [
                      data.linkedEntry.entryNumber,
                      data.linkedEntry.description,
                      formatDocDate(data.linkedEntry.journalDate, locale),
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  })}
                </Span>
                {interactive && (
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto px-0"
                    onClick={() =>
                      data.linkedEntry && openEntry(data.linkedEntry.id)
                    }
                  >
                    {t("reconcile.openEntry")}
                  </Button>
                )}
              </Div>
            )}
            {error && (
              <Div className="flex flex-col items-start gap-2">
                <P className="text-sm text-destructive">{error}</P>
                <Button type="button" variant="outline" onClick={release}>
                  {t("reconcile.undoOtherDate")}
                </Button>
              </Div>
            )}
            {data.splits && data.splits.length > 0 && (
              <Div className="flex flex-col gap-1">
                {data.splits.map((split) => (
                  <Div
                    key={split.id}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <Span className="min-w-0 [overflow-wrap:anywhere]">
                      {[
                        (split.targetType === "account"
                          ? bookingOptions.find(
                              ({ value }) => value === split.targetId,
                            )?.label
                          : undefined) ??
                          split.accountName ??
                          t(`split.types.${split.targetType}`),
                        split.documentNumber ??
                          (split.accountName ? undefined : split.description),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Span>
                    <Span className="shrink-0 tabular-nums">
                      {formatStatementMoney(
                        split.amount,
                        statementLine.currency,
                        locale,
                      )}
                    </Span>
                  </Div>
                ))}
              </Div>
            )}
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                {next ? (
                  <Button
                    type="button"
                    variant={advance ? "default" : "outline"}
                    onClick={() => goTo(next.id)}
                  >
                    {t("reconcile.nextLine")}
                  </Button>
                ) : (
                  total > 0 &&
                  done >= total && (
                    <P className="text-sm text-success">
                      {t("reconcile.allDone")}
                    </P>
                  )
                )}
                {data.canMatch && (
                  <Button
                    type="button"
                    variant={advance ? "outline" : "default"}
                    disabled={busy}
                    onClick={() => setReleasing(true)}
                  >
                    {t("adjustment.release")}
                  </Button>
                )}
              </Div>
            )}
          </Div>
        ) : (
          <>
            <Div className="flex flex-col gap-2">
              {suggestions.length > 0 ? (
                <P className="text-sm font-medium">
                  {t("reconcile.suggested")}
                </P>
              ) : (
                !canAct && (
                  <P className="text-sm text-muted-foreground">
                    {t("reconcile.noSuggestionHint")}
                  </P>
                )
              )}
              <Div className="flex flex-col gap-2">
                {suggestions.map((row) => {
                  const active = row.key === selectedKey;
                  return (
                    <Button
                      key={row.key}
                      type="button"
                      aria-pressed={active}
                      variant="outline"
                      disabled={!canAct}
                      className={cn(
                        "h-auto min-h-11 flex-col items-stretch gap-1 whitespace-normal p-3 text-start",
                        active &&
                          "border-primary bg-primary/5 ring-1 ring-primary",
                      )}
                      onClick={() =>
                        setPicked({ line: statementLine.id, key: row.key })
                      }
                    >
                      <Span className="flex min-w-0 justify-between gap-3">
                        <Span className="min-w-0 font-medium break-words">
                          {row.title}
                        </Span>
                        {row.amount && (
                          <Span className="shrink-0 tabular-nums">
                            {row.amount}
                          </Span>
                        )}
                      </Span>
                      <Span className="text-xs text-muted-foreground">
                        {row.subtitle}
                      </Span>
                      {row.adjustments?.map((adjustment) => (
                        <Span key={adjustment} className="text-xs">
                          {adjustment}
                        </Span>
                      ))}
                      {row.reasons.length > 0 && (
                        <Span className="text-xs text-success">
                          {row.reasons
                            .map((reason) => t(`reconcile.reasons.${reason}`))
                            .join(" · ")}
                        </Span>
                      )}
                    </Button>
                  );
                })}
                {suggestions.length > 0 && othersButton}
              </Div>
            </Div>
            {error && <P className="text-sm text-destructive">{error}</P>}
            {canAct && (
              <Div className="flex flex-col gap-3">
                {suggestions.length > 0 && (
                  <Div className="flex flex-wrap items-center gap-2">
                    {Boolean(selected?.adjustments?.length) && (
                      <P className="w-full text-sm text-muted-foreground">
                        {t("adjustment.confirmHint")}
                      </P>
                    )}
                    {selected?.confirm?.kind === "journal" &&
                      !selected.adjustments?.length && (
                        <P className="w-full text-sm text-muted-foreground">
                          {t("reconcile.linksOnly")}
                        </P>
                      )}
                    {selected?.confirm && (
                      <Button
                        type="button"
                        className="min-h-11"
                        aria-label={t("reconcile.confirm")}
                        disabled={busy || currentResult?.kind === "saved"}
                        onClick={() => void confirm()}
                      >
                        {t("reconcile.confirm")}
                        <Kbd className="ms-2 hidden rounded border border-current/30 px-1.5 text-xs @md:inline-flex">
                          {t("reconcile.enterKey")}
                        </Kbd>
                      </Button>
                    )}
                    {selected && !selected.confirm && (
                      <Button
                        type="button"
                        className="min-h-11"
                        onClick={openSplit}
                      >
                        {t("split.openAction")}
                      </Button>
                    )}
                    {skipButton}
                  </Div>
                )}
                <Div
                  className={cn(
                    "flex flex-col gap-2",
                    suggestions.length > 0 && "border-t pt-3",
                  )}
                >
                  <P className="text-sm font-medium">
                    {t("reconcile.otherwise")}
                  </P>
                  <Div className="flex flex-wrap items-center gap-2">
                    <AutocompleteField
                      aria-label={t("reconcile.bookTo")}
                      className="w-full @md:w-96"
                      value={bookTo ?? ""}
                      options={bookingOptions}
                      allowCustom={false}
                      placeholder={t("reconcile.bookTo")}
                      searchPlaceholder={accountT("accountField.search")}
                      onChange={(id) =>
                        setAccount({ line: statementLine.id, id })
                      }
                    />
                    <Button
                      type="button"
                      className="min-h-11"
                      variant={suggestions.length > 0 ? "outline" : "default"}
                      disabled={
                        busy || currentResult?.kind === "saved" || !bookTo
                      }
                      onClick={() => void book(bookTo, false)}
                    >
                      {t("reconcile.book")}
                    </Button>
                  </Div>
                  {suggestedBookTo && bookTo === suggestedBookTo && (
                    <P className="text-sm text-muted-foreground">
                      {t("reconcile.suggestedCategory")}
                    </P>
                  )}
                  {!bookTo && (
                    <P className="text-sm text-muted-foreground">
                      {t("reconcile.chooseCategory")}
                    </P>
                  )}
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto justify-start self-start px-0"
                    onClick={openSplit}
                  >
                    {t("reconcile.chooseDocument")}
                  </Button>
                  <SectionGroup
                    title={t("reconcile.moreOptions")}
                    collapsible
                    defaultOpen={false}
                    wrapTitle
                  >
                    <Div className="flex flex-wrap gap-2">
                      {drawing ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          aria-label={t("reconcile.private", {
                            account: drawing.name,
                          })}
                          disabled={busy}
                          onClick={() => void book(drawing.id, true)}
                        >
                          {t("reconcile.private", { account: drawing.name })}
                          <Kbd className="ms-2 hidden rounded border px-1.5 text-xs @md:inline-flex">
                            P
                          </Kbd>
                        </Button>
                      ) : (
                        ledger?.data && (
                          <Button
                            type="button"
                            variant="outline"
                            className="min-h-11"
                            onClick={createDrawingAccount}
                          >
                            {t("reconcile.createDrawing")}
                          </Button>
                        )
                      )}
                      {outgoing && !statementLine.supplierBillId && (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          onClick={draftBill}
                        >
                          {t("adjustment.draft")}
                        </Button>
                      )}
                    </Div>
                  </SectionGroup>
                </Div>
                {suggestions.length === 0 && (
                  <Div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    {othersButton}
                    {skipButton}
                  </Div>
                )}
                <P className="hidden text-xs text-muted-foreground @md:block">
                  {t("reconcile.keys")}
                </P>
              </Div>
            )}
          </>
        )}
      </Div>
      <FormAlertWidget field={{}} />
    </Div>
  );
}
