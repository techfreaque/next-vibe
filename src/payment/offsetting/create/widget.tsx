"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useEffectEvent, useMemo, useState } from "react";

import listDefinition from "../list/definition";
import { formatCentsDecimal } from "../model";
import type definition from "./definition";

type EligibleCandidate = NonNullable<
  typeof listDefinition.GET.types.ResponseOutput
>["eligibleCounterparties"][number];

interface OpenDocument {
  id: string;
  documentNumber: string;
  openCents: number;
}

/** Fills the oldest documents first until the shared amount is used up. */
function spread(
  documents: readonly OpenDocument[],
  total: number,
): Map<string, number> {
  let left = total;
  const amounts = new Map<string, number>();
  for (const { id, openCents } of documents) {
    const take = Math.min(openCents, left);
    if (take > 0) {
      amounts.set(id, take);
      left -= take;
    }
  }
  return amounts;
}

const invoicesOf = (candidate: EligibleCandidate): OpenDocument[] =>
  candidate.receivables.map(({ invoiceId, ...rest }) => ({
    ...rest,
    id: invoiceId,
  }));
const billsOf = (candidate: EligibleCandidate): OpenDocument[] =>
  candidate.payables.map(({ billId, ...rest }) => ({ ...rest, id: billId }));

function DocumentAmounts({
  title,
  documents,
  amounts,
  currency,
  onChange,
}: {
  title: string;
  documents: readonly OpenDocument[];
  amounts: ReadonlyMap<string, number>;
  currency: string;
  onChange: (id: string, cents: number) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  return (
    <SectionGroup title={title}>
      <Div className="flex flex-col divide-y">
        {documents.map((entry) => {
          const amount = amounts.get(entry.id);
          const invalid =
            amount !== undefined &&
            (Number.isNaN(amount) || amount > entry.openCents);
          return (
            <Div
              key={entry.id}
              className="flex items-center justify-between gap-3 py-2"
            >
              <Div className="flex min-w-0 flex-col">
                <Span className="truncate text-sm font-medium">
                  {entry.documentNumber}
                </Span>
                <Span
                  className={
                    invalid
                      ? "text-xs text-destructive"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {t("create.widget.openLabel", {
                    amount: formatMoney(
                      formatCentsDecimal(entry.openCents),
                      currency,
                      locale,
                    ),
                  })}
                </Span>
              </Div>
              <Div className="w-36 shrink-0">
                <DecimalInput
                  aria-label={`${entry.documentNumber}: ${t("create.widget.allocateLabel")}`}
                  aria-invalid={invalid}
                  className={invalid ? "border-destructive" : undefined}
                  locale={locale}
                  presentation="cents"
                  currency={currency}
                  suffix={currency}
                  value={amount}
                  onChange={(cents) => onChange(entry.id, cents)}
                  onClear={() => onChange(entry.id, 0)}
                />
              </Div>
            </Div>
          );
        })}
      </Div>
    </SectionGroup>
  );
}

function withAmount(
  amounts: ReadonlyMap<string, number>,
  id: string,
  cents: number,
): Map<string, number> {
  const next = new Map(amounts);
  if (cents === 0) {
    next.delete(id);
  } else {
    next.set(id, cents);
  }
  return next;
}

function sum(amounts: ReadonlyMap<string, number>): number {
  return [...amounts.values()].reduce(
    (total, cents) => total + (Number.isNaN(cents) ? 0 : cents),
    0,
  );
}

export function MutualOffsetCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop, push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const companyId = form.watch("companyId");
  const offsetDate = form.watch("offsetDate");
  const currency = form.watch("currency");
  const counterpartyName = form.watch("counterpartyName");
  const receivables = form.watch("receivableAllocations");
  const payables = form.watch("payableAllocations");
  const [chosenKey, setChosenKey] = useState<string>();

  useEffect(() => {
    if (interactive && !offsetDate) {
      form.setValue("offsetDate", new Date().toISOString().slice(0, 10));
    }
  }, [form, interactive, offsetDate]);

  const listQueryOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId: companyId ?? undefined,
          page: 1,
          pageSize: 10,
        },
        queryOptions: {
          enabled: interactive && Boolean(companyId) && !data?.id,
        },
      },
    }),
    [companyId, data?.id, interactive],
  );
  const listRead = useEndpoint(
    listDefinition,
    listQueryOptions,
    logger,
    user,
  ).read;
  const candidates = listRead?.data?.eligibleCounterparties;
  const chosen =
    candidates?.find(({ key }) => key === chosenKey) ??
    candidates?.find(
      (candidate) =>
        candidate.counterpartyName === counterpartyName &&
        candidate.currency === currency,
    );

  const setAmounts = (
    invoices: ReadonlyMap<string, number>,
    bills: ReadonlyMap<string, number>,
  ): void => {
    const options = {
      shouldDirty: true,
      shouldValidate: form.formState.isSubmitted,
    };
    form.setValue(
      "receivableAllocations",
      [...invoices].map(([invoiceId, allocatedCents]) => ({
        invoiceId,
        allocatedCents,
      })),
      options,
    );
    form.setValue(
      "payableAllocations",
      [...bills].map(([billId, allocatedCents]) => ({
        billId,
        allocatedCents,
      })),
      options,
    );
  };
  const fillFrom = (candidate: EligibleCandidate): void => {
    const options = { shouldDirty: true };
    form.setValue("counterpartyName", candidate.counterpartyName, options);
    form.setValue(
      "counterpartyTaxId",
      candidate.counterpartyTaxId ?? undefined,
      options,
    );
    form.setValue("currency", candidate.currency, options);
    setAmounts(
      spread(invoicesOf(candidate), candidate.maxOffsettableCents),
      spread(billsOf(candidate), candidate.maxOffsettableCents),
    );
  };
  const choose = (candidate: EligibleCandidate): void => {
    setChosenKey(candidate.key);
    fillFrom(candidate);
  };
  // With one possible partner there is nothing to choose.
  const only = candidates?.length === 1 && !chosen ? candidates[0] : undefined;
  const fillOnly = useEffectEvent(fillFrom);
  useEffect(() => {
    if (interactive && only) {
      fillOnly(only);
    }
  }, [interactive, only]);

  const invoiceAmounts = new Map(
    (receivables ?? []).map((row) => [row.invoiceId, row.allocatedCents]),
  );
  const billAmounts = new Map(
    (payables ?? []).map((row) => [row.billId, row.allocatedCents]),
  );
  const invoiceTotal = sum(invoiceAmounts);
  const billTotal = sum(billAmounts);
  const difference = invoiceTotal - billTotal;
  const isBalanced = invoiceTotal > 0 && difference === 0;
  const money = (cents: number): string =>
    formatMoney(formatCentsDecimal(cents), chosen?.currency ?? "EUR", locale);

  const openPostNow = (offsetId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[offsetId]/post/definition");
      push(def.default.POST, {
        urlPathParams: { offsetId },
        data: { action: "POST" },
      });
    })();
  };

  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../list/definition");
      push(def.default.GET, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("create.widget.back")}
    </Button>
  ) : undefined;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("create.title")}
        subtitle={t("create.description")}
        backButton={backButton}
      />

      <FormAlertWidget field={{}} />

      {data?.id ? (
        <ResultBanner
          variant="success"
          title={t("create.success.title")}
          message={`${data.offsetNumber} · ${data.counterpartyNameResponse} · ${formatMoney(data.totalOffsetFormatted, data.currencyResponse, locale)}`}
        >
          {interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => openPostNow(data.id)}
              >
                {t("create.widget.postNow")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openList}
              >
                {t("create.widget.backToList")}
              </Button>
            </Div>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-5">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          {interactive && listRead?.error && (
            <P role="alert" className="text-sm text-destructive">
              {listRead.error.message}
            </P>
          )}
          {interactive && companyId && !candidates && !listRead?.error && (
            <LoadingBlock />
          )}
          {candidates?.length === 0 && (
            <EmptyBlock
              title={t("list.widget.noEligibleTitle")}
              message={t("list.widget.noEligibleMessage")}
            />
          )}
          {candidates && candidates.length > 0 && (
            <SectionGroup title={t("create.widget.selectCandidate")}>
              <Div className="flex flex-wrap gap-2">
                {candidates.map((candidate) => (
                  <Button
                    key={candidate.key}
                    type="button"
                    size="sm"
                    aria-pressed={chosen?.key === candidate.key}
                    variant={
                      chosen?.key === candidate.key ? "default" : "outline"
                    }
                    onClick={() => choose(candidate)}
                  >
                    {`${candidate.counterpartyName} (${formatMoney(formatCentsDecimal(candidate.maxOffsettableCents), candidate.currency, locale)})`}
                  </Button>
                ))}
              </Div>
            </SectionGroup>
          )}

          {chosen && (
            <>
              <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <DocumentAmounts
                  title={t("create.widget.receivablesSection")}
                  documents={invoicesOf(chosen)}
                  amounts={invoiceAmounts}
                  currency={chosen.currency}
                  onChange={(id, cents) =>
                    setAmounts(
                      withAmount(invoiceAmounts, id, cents),
                      billAmounts,
                    )
                  }
                />
                <DocumentAmounts
                  title={t("create.widget.payablesSection")}
                  documents={billsOf(chosen)}
                  amounts={billAmounts}
                  currency={chosen.currency}
                  onChange={(id, cents) =>
                    setAmounts(
                      invoiceAmounts,
                      withAmount(billAmounts, id, cents),
                    )
                  }
                />
              </Div>
              <Div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm">
                <Div className="flex flex-wrap items-center gap-4">
                  <Span>{`${t("create.widget.arTotalLabel")}: ${money(invoiceTotal)}`}</Span>
                  <Span>{`${t("create.widget.apTotalLabel")}: ${money(billTotal)}`}</Span>
                  {!isBalanced && (
                    <Span className="text-destructive">
                      {`${t("create.widget.differenceLabel")}: ${money(difference)}`}
                    </Span>
                  )}
                  <StatusPill
                    status={isBalanced ? "BALANCED" : "UNBALANCED"}
                    label={
                      isBalanced
                        ? t("create.widget.balancedBadge")
                        : t("create.widget.unbalancedBadge")
                    }
                    variant={isBalanced ? "success" : "warning"}
                  />
                </Div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => choose(chosen)}
                >
                  {t("create.widget.autoBalance")}
                </Button>
              </Div>
              <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextFieldWidget
                  fieldName="offsetDate"
                  field={field.children.offsetDate}
                />
              </Div>
              <AdminFormMore title={t("create.widget.more")}>
                <TextFieldWidget
                  fieldName="counterpartyName"
                  field={field.children.counterpartyName}
                />
                <TextFieldWidget
                  fieldName="counterpartyTaxId"
                  field={field.children.counterpartyTaxId}
                />
                <TextFieldWidget
                  fieldName="writtenNoticeReference"
                  field={field.children.writtenNoticeReference}
                />
                <TextareaFieldWidget
                  fieldName="notes"
                  field={field.children.notes}
                />
              </AdminFormMore>
              {interactive && (
                <Div className="flex justify-end">
                  <SubmitButtonWidget<typeof definition.POST>
                    field={{ text: "create.widget.submitDraft" }}
                  />
                </Div>
              )}
            </>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
