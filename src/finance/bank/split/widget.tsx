"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";

import { BillRuns } from "@/payment/bill/payment-batch/bill-runs";

import candidatesDefinition from "../candidates/definition";
import { BankLinePicker } from "../shared/line-picker";
import { BankPageHeader } from "../shared/page-header";
import { formatStatementMoney } from "../statement/display";
import type definition from "./definition";
import {
  amountFor,
  emptyRow,
  firstRows,
  restOf,
  splitGap,
  type SplitRow,
  type SplitTargetType,
} from "./rows";

interface TargetOption {
  id: string;
  label: string;
}

const TARGET_TYPES: readonly SplitTargetType[] = [
  "invoice",
  "bill",
  "account",
  "journal_line",
];

export function BankSplitWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const [companyId, lineId] = useWatch({
    control: form.control,
    name: ["companyId", "lineId"],
  });
  const [pickedInForm] = useState(() => !z.uuid().safeParse(lineId).success);

  const validScope =
    interactive &&
    !data &&
    z.uuid().safeParse(companyId).success &&
    z.uuid().safeParse(lineId).success;

  const candidateOpts = useMemo(
    () => ({
      read: {
        initialState: { companyId, lineId, includeAccounts: true },
        queryOptions: { enabled: validScope },
      },
    }),
    [companyId, lineId, validScope],
  );
  const candidateRead = useEndpoint(
    candidatesDefinition,
    candidateOpts,
    logger,
    user,
  ).read;
  const loaded = candidateRead?.data;
  const review =
    loaded?.statementLine.id === lineId &&
    loaded?.selectedCompanyId === companyId
      ? loaded
      : undefined;

  const accounts = review?.accounts ?? [];

  const [asked] = useState(() => form.getValues("allocations"));
  const [edited, setEdited] = useState<{ line: string; rows: SplitRow[] }>();
  const suggested = useMemo(
    () => (review ? firstRows(review, asked) : []),
    [review, asked],
  );
  const rows = edited?.line === lineId ? edited.rows : suggested;
  const setRows = (change: (rows: SplitRow[]) => SplitRow[]): void =>
    setEdited({ line: lineId, rows: change(rows) });

  const lineCurrency = review?.statementLine.currency ?? "EUR";
  const remaining = review ? restOf(review, rows) : 0;
  const gap = review && splitGap(review, rows);

  const addRow = (): void =>
    setRows((prev) => [...prev, emptyRow(review, remaining)]);

  const updateRow = (key: string, patch: Partial<SplitRow>): void =>
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );

  const chooseTarget = (row: SplitRow, targetId: string): void =>
    updateRow(row.key, {
      targetId,
      amount:
        row.typed || !review
          ? row.amount
          : amountFor(
              review,
              row.targetType,
              targetId,
              remaining + (Number(row.amount) || 0),
            ),
    });

  const removeRow = (key: string): void =>
    setRows((prev) => prev.filter((row) => row.key !== key));

  const submitSplit = (): void => {
    form.setValue(
      "allocations",
      rows.map((r) => ({
        targetType: r.targetType,
        targetId: r.targetId,
        amount: r.amount.trim(),
        description: r.description.trim() || undefined,
      })),
      { shouldDirty: true },
    );
    form.setValue("confirm", true, { shouldDirty: true });
    onSubmit?.();
  };

  const papers = (type: "invoice" | "bill"): TargetOption[] =>
    (review?.documentCandidates ?? [])
      .filter(({ documentType }) => documentType === type)
      .map((doc) => ({
        id: doc.id,
        label: `${[doc.documentNumber, doc.counterpartyName].filter(Boolean).join(" · ")} (${formatStatementMoney(doc.openAmount, doc.currency, locale)})`,
      }));
  const options: Record<SplitTargetType, TargetOption[]> = {
    invoice: papers("invoice"),
    bill: papers("bill"),
    account: accounts.map(({ id, code, name }) => ({
      id,
      label: `${code} ${name}`,
    })),
    journal_line: (review?.matches ?? []).map((entry) => ({
      id: entry.id,
      label: `${entry.entryNumber} · ${entry.description}`,
    })),
  };

  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("split.title")}
        subtitle={t("split.description")}
      />
      {data ? (
        <>
          <ResultBanner
            variant="success"
            title={t("split.success")}
            message={formatDocDate(data.matchedAt, locale)}
          />
          {interactive && data.createdJournalEntryId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const entryId = data.createdJournalEntryId;
                if (entryId) {
                  void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
                    ({ default: routes }) =>
                      push(routes.GET, { urlPathParams: { entryId } }),
                  );
                }
              }}
            >
              {t("adjustment.journal")}
            </Button>
          )}
        </>
      ) : (
        <>
          {!z.uuid().safeParse(companyId).success && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          {interactive &&
            companyId &&
            (pickedInForm || candidateRead?.isError) && (
              <BankLinePicker
                key={companyId}
                companyId={companyId}
                value={lineId}
                status="open"
                onSelect={(id) =>
                  form.setValue("lineId", id, { shouldDirty: true })
                }
              />
            )}
          {candidateRead?.isError && (
            <ResultBanner
              variant="warning"
              title={candidateRead.error?.message ?? t("errors.network.title")}
            />
          )}
          {review && !review.canMatch && (
            <ResultBanner variant="info" title={t("ui.alreadyMatched")} />
          )}
          {review && (
            <SectionGroup title={t("fields.line")}>
              <DetailGrid columns={2}>
                <DetailField
                  label={t("statement.columns.counterparty")}
                  value={
                    review.statementLine.counterparty ||
                    review.statementLine.description ||
                    "-"
                  }
                />
                <DetailField
                  label={t("fields.bookedDate")}
                  value={formatDocDate(review.statementLine.bookedDate, locale)}
                />
                <DetailField
                  label={t("fields.amount")}
                  value={formatStatementMoney(
                    review.statementLine.amount,
                    lineCurrency,
                    locale,
                  )}
                />
                <DetailField
                  label={t("split.remaining")}
                  value={
                    <Span
                      className={
                        remaining === 0
                          ? "font-semibold text-success tabular-nums"
                          : "font-semibold text-warning tabular-nums"
                      }
                    >
                      {formatStatementMoney(remaining, lineCurrency, locale)}
                    </Span>
                  }
                />
              </DetailGrid>
            </SectionGroup>
          )}

          {review?.canMatch && interactive && (
            <SectionGroup title={t("split.allocations")}>
              <Div className="flex flex-col gap-3">
                {rows.map((row) => (
                  <Div
                    key={row.key}
                    className="grid gap-2 rounded-lg border bg-card p-3 @2xl:grid-cols-2 @5xl:grid-cols-[13rem_minmax(0,1.6fr)_9rem_minmax(0,1fr)_auto]"
                  >
                    <Select
                      value={row.targetType}
                      onValueChange={(value) => {
                        const targetType = TARGET_TYPES.find(
                          (type) => type === value,
                        );
                        if (targetType) {
                          updateRow(row.key, { targetType, targetId: "" });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TARGET_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {t(`split.types.${type}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      value={row.targetId}
                      disabled={options[row.targetType].length === 0}
                      onValueChange={(id) => chooseTarget(row, id)}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t(
                            options[row.targetType].length === 0
                              ? "split.nothingOpen"
                              : "split.selectTarget",
                          )}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {options[row.targetType].map(({ id, label }) => (
                          <SelectItem key={id} value={id}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <DecimalInput
                      className="h-9"
                      value={row.amount || undefined}
                      locale={locale}
                      presentation="money"
                      currency={lineCurrency}
                      aria-label={t("fields.amount")}
                      onClear={() =>
                        updateRow(row.key, { amount: "", typed: false })
                      }
                      onChange={(amount) =>
                        updateRow(row.key, {
                          amount: String(amount),
                          typed: true,
                        })
                      }
                      placeholder={t("fields.amount")}
                    />

                    <Input
                      value={row.description}
                      onChange={(e) =>
                        updateRow(row.key, { description: e.target.value })
                      }
                      placeholder={t("fields.description")}
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={rows.length <= 1}
                      onClick={() => removeRow(row.key)}
                    >
                      {t("split.removeRow")}
                    </Button>
                  </Div>
                ))}
                <BillRuns
                  companyId={companyId}
                  billIds={rows.flatMap(({ targetType, targetId }) =>
                    targetType === "bill" ? [targetId] : [],
                  )}
                  effect="bank"
                />
                <Div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addRow}
                  >
                    {t("split.addRow")}
                  </Button>
                  <Div className="flex flex-wrap items-center justify-end gap-3">
                    {gap && (
                      <Span
                        aria-live="polite"
                        className="text-sm text-muted-foreground"
                      >
                        {"amount" in gap
                          ? t(`split.missing.${gap.reason}`, {
                              amount: formatStatementMoney(
                                gap.amount,
                                lineCurrency,
                                locale,
                              ),
                            })
                          : t(`split.missing.${gap.reason}`)}
                      </Span>
                    )}
                    <Button
                      type="button"
                      disabled={isSubmitting || Boolean(gap)}
                      onClick={submitSplit}
                    >
                      {t("split.confirmAction")}
                    </Button>
                  </Div>
                </Div>
              </Div>
            </SectionGroup>
          )}
          <FormAlertWidget field={{}} />
        </>
      )}
    </WidgetShell>
  );
}
