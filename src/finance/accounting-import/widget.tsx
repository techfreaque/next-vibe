"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
import {
  formatDocDate,
  formatPercent,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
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
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { ArchiveBackButton } from "@/finance/document-archive/widget-parts";
import billDetail from "@/payment/bill/[billId]/get/definition";

import applyDefinition from "./apply/definition";
import definition from "./definition";
import { MAX_SOURCE_BYTES } from "./limits";
import type { ImportAmounts, ImportReview } from "./model";

function Amounts({
  totals,
  currency,
}: {
  totals: ImportAmounts;
  currency: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const money = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
  return (
    <DetailGrid>
      <DetailField label={t("net")} value={money.format(totals.net)} />
      <DetailField label={t("tax")} value={money.format(totals.tax)} />
      <DetailField label={t("gross")} value={money.format(totals.gross)} />
    </DetailGrid>
  );
}

function Review({
  review,
  interactive,
}: {
  review: ImportReview;
  interactive: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const canOpenBill =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const create = useApiMutation(
    applyDefinition.POST,
    logger,
    user,
    applyDefinition.POST.options?.mutationOptions,
  );
  const [selected, setSelected] = useState<number>();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string>();
  const [receipts, setReceipts] = useState<Record<number, string>>({});
  const { provenance } = review;
  const count = new Intl.NumberFormat(stableIntlLocale(locale));
  const applied = Object.keys(receipts).length;
  return (
    <Div className="flex flex-col gap-4">
      <SectionGroup title={t("review")} subtitle={t("reviewHelp")}>
        <DetailGrid>
          <DetailField label={t("company")} value={review.companyName} />
          <DetailField label={t("sourceUnit")} value={provenance.sourceUnit} />
          <DetailField label={t("pack")} value={provenance.packId} />
          <DetailField
            label={t("sourceCount")}
            value={count.format(review.sourceCount)}
          />
          <DetailField
            label={t("reconciledCount")}
            value={count.format(review.reconciledCount)}
          />
          <DetailField
            label={t("readyCount")}
            value={count.format(review.readyCount - applied)}
          />
          <DetailField
            label={t("appliedCount")}
            value={count.format(review.appliedCount + applied)}
          />
        </DetailGrid>
        <Amounts totals={review.reconciledTotals} currency={review.currency} />
        <P className="break-all font-mono text-xs text-muted-foreground">
          SHA-256 {provenance.sha256}
        </P>
      </SectionGroup>
      {review.rows.map((row) => {
        const invoice = row.document;
        const billId = receipts[row.row] ?? row.billId;
        const token = row.token;
        return (
          <SectionGroup
            key={row.row}
            title={invoice?.supplierNumber ?? row.sourceItemId}
            subtitle={invoice?.supplier.name}
            collapsible
            defaultOpen={review.rows.length === 1}
          >
            {invoice && (
              <>
                <DetailGrid>
                  <DetailField
                    label={t("bookNumber")}
                    value={invoice.bookNumber}
                  />
                  <DetailField
                    label={t("date")}
                    value={formatDocDate(invoice.date, locale)}
                  />
                  {invoice.dueDate && (
                    <DetailField
                      label={t("dueDate")}
                      value={formatDocDate(invoice.dueDate, locale)}
                    />
                  )}
                  {invoice.taxDate && (
                    <DetailField
                      label={t("taxDate")}
                      value={formatDocDate(invoice.taxDate, locale)}
                    />
                  )}
                  {invoice.accountingDate && (
                    <DetailField
                      label={t("accountingDate")}
                      value={formatDocDate(invoice.accountingDate, locale)}
                    />
                  )}
                  {invoice.buyer && (
                    <DetailField
                      label={t("buyer")}
                      value={invoice.buyer.name}
                    />
                  )}
                  {(invoice.supplier.vatId || invoice.supplier.taxId) && (
                    <DetailField
                      label={t("supplierTaxId")}
                      value={[invoice.supplier.vatId, invoice.supplier.taxId]
                        .filter(Boolean)
                        .join(" / ")}
                    />
                  )}
                  {row.vendorName && (
                    <DetailField label={t("vendor")} value={row.vendorName} />
                  )}
                  <DetailField label={t("kind")} value={t("receivedInvoice")} />
                  <DetailField
                    label={t("sourceId")}
                    value={invoice.sourceId ?? row.sourceItemId}
                  />
                </DetailGrid>
                <Amounts totals={invoice.totals} currency={invoice.currency} />
                <SectionGroup
                  title={t("lineItems")}
                  collapsible
                  defaultOpen={false}
                >
                  {invoice.lines.map((line, index) => (
                    <Div
                      key={line.sourceId ?? index}
                      className="space-y-2 border-b pb-3 last:border-0"
                    >
                      <P>{line.description}</P>
                      <P>
                        {formatQuantity(line.quantity, locale)} {line.unit}
                      </P>
                      <Amounts totals={line} currency={invoice.currency} />
                    </Div>
                  ))}
                </SectionGroup>
                {invoice.taxBreakdown
                  .filter(({ gross }) => gross > 0)
                  .map((band) => {
                    const rates = new Set(
                      invoice.lines
                        .filter((line) => line.band === band.band)
                        .map((line) => line.taxRate),
                    );
                    const labels = [...rates].flatMap((rate) =>
                      rate === null ? [] : [formatPercent(rate, locale)],
                    );
                    return (
                      <Div key={band.band} className="rounded border p-3">
                        <P>
                          {labels.length
                            ? labels.join(" / ")
                            : t(`band.${band.band}`)}
                        </P>
                        <Amounts totals={band} currency={invoice.currency} />
                      </Div>
                    );
                  })}
              </>
            )}
            {row.issue && (
              <P className="text-sm text-destructive">
                {t(`issues.${row.issue}`)}
              </P>
            )}
            {billId && (
              <Div className="flex flex-wrap items-center gap-2">
                <P>{t("applied")}</P>
                {interactive && canOpenBill && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      navigation.push(billDetail.GET, {
                        urlPathParams: { billId },
                      })
                    }
                  >
                    {t("openBill")}
                  </Button>
                )}
              </Div>
            )}
            {interactive &&
              token &&
              !billId &&
              (selected !== row.row ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => {
                    setSelected(row.row);
                    setMessage(undefined);
                  }}
                >
                  {t("apply")}
                </Button>
              ) : (
                <Div className="space-y-2">
                  <P>{t("applyHelp")}</P>
                  {message && (
                    <P className="text-destructive" role="alert">
                      {message}
                    </P>
                  )}
                  <Div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={pending}
                      onClick={async () => {
                        if (pending) {
                          return;
                        }
                        setPending(true);
                        setMessage(undefined);
                        try {
                          const result = await create.mutateAsync({
                            requestData: { token, confirmed: true },
                          });
                          if (result.success) {
                            setReceipts((previous) => ({
                              ...previous,
                              [row.row]: result.data.receipt.billId,
                            }));
                            setSelected(undefined);
                          } else {
                            setMessage(result.message);
                          }
                        } finally {
                          setPending(false);
                        }
                      }}
                    >
                      {t("confirm")}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={pending}
                      onClick={() => setSelected(undefined)}
                    >
                      {t("cancel")}
                    </Button>
                  </Div>
                </Div>
              ))}
          </SectionGroup>
        );
      })}
    </Div>
  );
}

export default function ImportWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>()?.review;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const preview = useApiMutation(definition.POST, logger, user);
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const workspaceCompany = useToolCompanyId();
  const [companyId, currency, source] = form.watch([
    "companyId",
    "sourceCurrency",
    "source",
  ]);
  const [submitted, setSubmitted] = useState<{
    source: string;
    review: ImportReview;
  }>();
  const [previewError, setPreviewError] = useState<string>();
  const [previewPending, setPreviewPending] = useState(false);
  const [reading, setReading] = useState(false);
  const [fileError, setFileError] = useState(false);
  const reader = useRef<FileReader | null>(null);
  const attempt = useRef(0);
  useEffect(() => {
    if (interactive && workspaceCompany && companyId !== workspaceCompany) {
      form.setValue("companyId", workspaceCompany, { shouldDirty: true });
    }
  }, [companyId, form, interactive, workspaceCompany]);
  useEffect(
    () => (): void => {
      reader.current?.abort();
    },
    [],
  );

  const pick = (file: File | undefined): void => {
    attempt.current += 1;
    reader.current?.abort();
    reader.current = null;
    setSubmitted(undefined);
    setPreviewError(undefined);
    setPreviewPending(false);
    setFileError(false);
    setReading(false);
    form.setValue("source", "", { shouldDirty: true });
    if (!file) {
      return;
    }
    if (!file.size || file.size > MAX_SOURCE_BYTES) {
      setFileError(true);
      return;
    }
    const next = new FileReader();
    reader.current = next;
    setReading(true);
    next.addEventListener("loadend", () => {
      if (reader.current !== next) {
        return;
      }
      setReading(false);
      const base64 =
        typeof next.result === "string" ? next.result.split(",")[1] : undefined;
      if (base64) {
        form.setValue("source", base64, { shouldDirty: true });
      } else {
        setFileError(true);
      }
    });
    next.readAsDataURL(file);
  };

  const selectedCompany = workspaceCompany ?? companyId;
  const previewSource = async (): Promise<void> => {
    if (!selectedCompany || !source || !currency || previewPending) {
      return;
    }
    const request = ++attempt.current;
    setSubmitted(undefined);
    setPreviewError(undefined);
    setPreviewPending(true);
    try {
      const response = await preview.mutateAsync({
        requestData: {
          companyId: selectedCompany,
          sourceCurrency: currency,
          source,
        },
      });
      if (request === attempt.current) {
        if (response.success) {
          setSubmitted({ source, review: response.data.review });
        } else {
          setPreviewError(response.message);
        }
      }
    } catch {
      if (request === attempt.current) {
        setPreviewError(t("errors.server"));
      }
    } finally {
      if (request === attempt.current) {
        setPreviewPending(false);
      }
    }
  };
  const review = interactive
    ? submitted &&
      submitted.source === source &&
      submitted.review.companyId === selectedCompany &&
      submitted.review.currency === currency
      ? submitted.review
      : null
    : result;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        backButton={<ArchiveBackButton />}
      />
      <FormAlertWidget field={{}} />
      {interactive && (
        <SectionGroup title={t("file")}>
          {!workspaceCompany && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={children.companyId}
            />
          )}
          <CurrencySelectFieldWidget
            fieldName="sourceCurrency"
            field={children.sourceCurrency}
          />
          {supportsTextFileDownload ? (
            <Div className="space-y-2">
              <Label htmlFor="accounting-import-source">{t("file")}</Label>
              <Input
                id="accounting-import-source"
                type="file"
                accept=".xml,application/xml,text/xml"
                onChange={(event) => pick(event.target.files?.[0])}
              />
              {fileError && (
                <P className="text-destructive" role="alert">
                  {t("errors.file")}
                </P>
              )}
            </Div>
          ) : (
            <TextareaFieldWidget fieldName="source" field={children.source} />
          )}
          {previewError && (
            <P role="alert" className="text-destructive">
              {previewError}
            </P>
          )}
          <Button
            type="button"
            disabled={
              previewPending ||
              reading ||
              !source ||
              !selectedCompany ||
              !/^[A-Z]{3}$/u.test(currency ?? "")
            }
            onClick={() => void previewSource()}
          >
            {t("preview")}
          </Button>
        </SectionGroup>
      )}
      {review && (
        <Review
          key={`${review.companyId}:${review.provenance.sha256}`}
          review={review}
          interactive={interactive}
        />
      )}
    </WidgetShell>
  );
}
