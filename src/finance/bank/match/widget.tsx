"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";

import candidatesDefinition from "../candidates/definition";
import { bankLineLabel, BankLinePicker } from "../shared/line-picker";
import { BankPageHeader } from "../shared/page-header";
import type definition from "./definition";

export function BankMatchWidget({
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
  const [lineId, journalLineId, companyId] = useWatch({
    control: form.control,
    name: ["lineId", "journalLineId", "companyId"],
  });
  const [pickedInForm] = useState(() => !z.uuid().safeParse(lineId).success);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const readEnabled =
    interactive &&
    !data &&
    z.uuid().safeParse(lineId).success &&
    z.uuid().safeParse(companyId).success;
  const options = useMemo(
    () => ({
      read: {
        initialState: { companyId, lineId },
        queryOptions: { enabled: readEnabled },
      },
    }),
    [companyId, lineId, readEnabled],
  );
  const candidateRead = useEndpoint(
    candidatesDefinition,
    options,
    logger,
    user,
  ).read;
  const loaded = candidateRead?.data;
  const review =
    !candidateRead?.isLoadingFresh &&
    loaded?.statementLine.id === lineId &&
    loaded?.selectedCompanyId === companyId
      ? loaded
      : undefined;
  const journal = review?.matches.find(({ id }) => id === journalLineId);
  const exactAmount = review?.statementLine.amount;
  const exactCurrency = review?.statementLine.currency;
  const showExact =
    exactAmount !== undefined && /\.\d{2}\d*[1-9]\d*$/u.test(exactAmount);

  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("match.title")}
        subtitle={t("match.description")}
      />
      {data ? (
        <>
          <ResultBanner
            title={t("match.success")}
            variant="success"
            message={formatDocDate(data.matchedAt, locale)}
          />
          {interactive && data.adjustmentJournalEntryId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const entryId = data.adjustmentJournalEntryId;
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
                onSelect={(id) => {
                  form.setValue("lineId", id, { shouldDirty: true });
                  form.setValue("journalLineId", "", { shouldDirty: true });
                }}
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
          {review?.canMatch &&
            (review.matches.length === 0 ? (
              <ResultBanner
                variant="info"
                title={t("ui.noCandidates")}
                message={t("ui.noCandidatesHint")}
              />
            ) : (
              <Select
                value={journal?.id}
                onValueChange={(id) => {
                  if (review.matches.some((entry) => entry.id === id)) {
                    form.setValue("journalLineId", id, { shouldDirty: true });
                  }
                }}
              >
                <SelectTrigger aria-label={t("fields.journalLine")}>
                  <SelectValue placeholder={t("fields.journalLine")} />
                </SelectTrigger>
                <SelectContent>
                  {review.matches.map((entry) => (
                    <SelectItem key={entry.id} value={entry.id}>
                      {[
                        entry.entryNumber,
                        entry.description,
                        formatDocDate(entry.journalDate, locale),
                      ].join(" · ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ))}
          {review && journal && (
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.line")}
                value={bankLineLabel(review.statementLine, locale)}
              />
              <DetailField
                label={t("fields.entryNumber")}
                value={journal.entryNumber}
              />
              <DetailField
                label={t("fields.amount")}
                value={formatMoney(
                  review.statementLine.amount,
                  review.statementLine.currency,
                  locale,
                )}
              />
              {showExact &&
                exactCurrency &&
                /^[A-Z]{3}$/u.test(exactCurrency) && (
                  <DetailField
                    label={t("fields.exactAmount")}
                    value={new Intl.NumberFormat(stableIntlLocale(locale), {
                      style: "currency",
                      currency: exactCurrency,
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 4,
                    }).format(Number(exactAmount))}
                  />
                )}
              {journal.fee !== undefined && journal.fee !== 0 && (
                <DetailField
                  label={t("statement.columns.feeAmount")}
                  value={formatMoney(
                    journal.fee,
                    review.statementLine.currency,
                    locale,
                  )}
                />
              )}
              {journal.fx !== undefined && journal.fx !== 0 && (
                <DetailField
                  label={t("adjustment.fxDifference")}
                  value={formatMoney(
                    journal.fx,
                    review.statementLine.currency,
                    locale,
                  )}
                />
              )}
            </DetailGrid>
          )}
          <P className="text-sm text-muted-foreground">
            {t(
              journal?.kind === "fee" || journal?.kind === "fx"
                ? "adjustment.confirmHint"
                : "ui.confirmHint",
            )}
          </P>
          <FormAlertWidget field={{}} />
          {interactive && onSubmit && (
            <Button
              type="button"
              className="self-end"
              disabled={isSubmitting || !journal || !review?.canMatch}
              onClick={() => {
                form.setValue("confirm", true);
                onSubmit();
              }}
            >
              {t("ui.matchAction")}
            </Button>
          )}
        </>
      )}
    </WidgetShell>
  );
}
