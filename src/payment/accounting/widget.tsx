"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId, useState } from "react";
import { z } from "zod";

import { scopedTranslation as paymentTranslation } from "../i18n";
import definition, { maxEvidenceSelection } from "./definition";

type EvidenceRow =
  (typeof definition.GET)["types"]["ResponseOutput"]["rows"][number];
const pickedEvidenceSchema = z.object({ id: z.uuid(), externalId: z.string() });

export function AccountingListWidget({
  field: { children },
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const onPick = usePickerCallback<EvidenceRow>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const companyId = form.watch("companyId");
  const search = form.watch("search") ?? "";
  const salesOnly = form.watch("salesOnly") ?? false;
  const page = form.watch("page") ?? 1;
  const searchId = useId();
  const read = useWidgetEndpointMutations()?.read;
  const submit = useWidgetOnSubmit();
  const { t: tPayment } = paymentTranslation.scopedT(locale);
  const numberFormat = new Intl.NumberFormat(stableIntlLocale(locale));
  const setPage = (next: number): void =>
    form.setValue("page", next, { shouldDirty: true });
  const applyPage = (next: number): void => {
    setPage(next);
    submit?.();
  };
  const setSearch = (next: string): void => {
    setPage(1);
    form.setValue("search", next, { shouldDirty: true });
  };
  const openMapping = (): void => {
    void (async (): Promise<void> => {
      const { default: mapping } = await import("./mapping/definition");
      push(mapping.POST, { data: { companyId } });
    })();
  };
  const openRecognition = (evidenceId: string): void => {
    void (async (): Promise<void> => {
      const { default: recognition } = await import("./recognition/definition");
      push(recognition.POST, { data: { companyId, evidenceId, dryRun: true } });
    })();
  };
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("intro")}
        actions={
          interactive && !responseOnly && !onPick ? (
            <Button type="button" variant="outline" onClick={openMapping}>
              {t("configure")}
            </Button>
          ) : undefined
        }
      />
      {interactive && !responseOnly && (
        <Div className="flex flex-wrap items-end gap-3">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={children.companyId}
            onValueChange={() => applyPage(1)}
          />
          <Div className="flex min-w-0 flex-col gap-1">
            <Label htmlFor={searchId}>{t("searchReference")}</Label>
            <Input
              id={searchId}
              maxLength={250}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Div>
          {!onPick && (
            <Button
              type="button"
              variant={salesOnly ? "default" : "outline"}
              aria-pressed={salesOnly}
              onClick={() => {
                form.setValue("salesOnly", !salesOnly, { shouldDirty: true });
                applyPage(1);
              }}
            >
              {t("salesOnly")}
            </Button>
          )}
          <Button
            type="button"
            disabled={!companyId || read?.isFetching}
            onClick={() => applyPage(1)}
          >
            {t("findEvidence")}
          </Button>
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data && (
        <>
          <SectionGroup title={t("sources")}>
            {data.rows.length === 0 ? (
              <EmptyBlock
                title={t("empty")}
                message={t(search ? "evidenceSearchEmpty" : "evidenceEmpty")}
                action={
                  interactive && !responseOnly
                    ? search
                      ? {
                          label: t("clearEvidenceSearch"),
                          onClick: () => {
                            setSearch("");
                            submit?.();
                          },
                        }
                      : !onPick
                        ? { label: t("configure"), onClick: openMapping }
                        : undefined
                    : undefined
                }
              />
            ) : (
              data.rows.map((row) => (
                <Div
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-b-0"
                >
                  <Div className="flex min-w-0 flex-col gap-1">
                    <Span className="font-medium break-all">
                      {row.externalId}
                    </Span>
                    <Span className="text-xs text-muted-foreground">
                      {t(
                        row.sourceKind === "sale"
                          ? "saleType"
                          : row.sourceKind === "fee"
                            ? "feeType"
                            : row.sourceKind === "chargeback"
                              ? "chargebackType"
                              : "refundType",
                      )}
                      {[
                        tPayment(row.provider),
                        row.sourceDate
                          ? formatDocDate(row.sourceDate, locale)
                          : undefined,
                      ]
                        .filter(Boolean)
                        .map((part) => ` · ${part}`)
                        .join("")}
                    </Span>
                  </Div>
                  {(() => {
                    const amount =
                      row.sourceKind === "fee" ? row.feeMinor : row.grossMinor;
                    return amount === null ? null : (
                      <Span className="tabular-nums">
                        {formatMoney(amount / 100, row.currency, locale)}
                      </Span>
                    );
                  })()}
                  {interactive &&
                    !responseOnly &&
                    !onPick &&
                    row.sourceKind === "sale" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openRecognition(row.id)}
                      >
                        {t("recognitionTitle")}
                      </Button>
                    )}
                  {interactive && !responseOnly && onPick && (
                    <Button type="button" size="sm" onClick={() => onPick(row)}>
                      {t("selectEvidence")}
                    </Button>
                  )}
                  {interactive && !responseOnly && !onPick && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        push(definition.POST, {
                          data: {
                            companyId,
                            evidenceIds: row.id,
                            dryRun: true,
                          },
                        })
                      }
                    >
                      {t("review")}
                    </Button>
                  )}
                </Div>
              ))
            )}
            {interactive && !responseOnly && (page > 1 || data.hasMore) && (
              <Div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1 || read?.isFetching}
                  onClick={() => applyPage(page - 1)}
                >
                  {t("previousEvidence")}
                </Button>
                <Span className="text-sm">
                  {t("evidencePageNumber", { page: numberFormat.format(page) })}
                </Span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!data.hasMore || read?.isFetching}
                  onClick={() => applyPage(page + 1)}
                >
                  {t("moreEvidence")}
                </Button>
              </Div>
            )}
          </SectionGroup>
          {!onPick && (
            <SectionGroup
              title={t("merchant")}
              collapsible={interactive && !responseOnly}
              defaultOpen={false}
            >
              <DetailGrid columns={3}>
                {data.stripeTestMerchant && (
                  <DetailField
                    label={t("stripeTest")}
                    value={data.stripeTestMerchant}
                  />
                )}
                {data.stripeLiveMerchant && (
                  <DetailField
                    label={t("stripeLive")}
                    value={data.stripeLiveMerchant}
                  />
                )}
                {data.nowMerchant && (
                  <DetailField
                    label={t("nowMerchant")}
                    value={data.nowMerchant}
                  />
                )}
              </DetailGrid>
            </SectionGroup>
          )}
        </>
      )}
    </WidgetShell>
  );
}

export function AccountingReconcileWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const evidenceIds = (form.watch("evidenceIds") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const [pickedLabels, setPickedLabels] = useState<ReadonlyMap<string, string>>(
    () => new Map(),
  );
  const pickEvidence = (): void => {
    push(definition.GET, {
      data: { companyId },
      renderInModal: true,
      pickerLabelField: "externalId",
      pickerCallback: (value) => {
        const picked = pickedEvidenceSchema.safeParse(value);
        const current = (form.getValues("evidenceIds") ?? "")
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean);
        if (
          !picked.success ||
          current.includes(picked.data.id) ||
          current.length >= maxEvidenceSelection
        ) {
          return;
        }
        const { id, externalId } = picked.data;
        form.setValue("evidenceIds", [...current, id].join(","), {
          shouldDirty: true,
          shouldValidate: true,
        });
        setPickedLabels((labels) => new Map(labels).set(id, externalId));
      },
    });
  };
  const openFeeEntry = (externalReference: string): void => {
    void (async (): Promise<void> => {
      const { default: supplierEvidence } =
        await import("@/finance/supplier-evidence/definition");
      push(supplierEvidence.POST, {
        data: {
          companyId,
          externalReference,
          operation: "processorFee",
          dryRun: true,
        },
      });
    })();
  };
  const openFeeBill = (billId: string): void => {
    void (async (): Promise<void> => {
      const { default: bill } =
        await import("@/payment/bill/[billId]/get/definition");
      push(bill.GET, { urlPathParams: { billId } });
    })();
  };
  const openInvoice = (invoiceId: string): void => {
    void (async (): Promise<void> => {
      const { default: invoice } =
        await import("@/payment/invoice/[invoiceId]/get/definition");
      push(invoice.GET, { urlPathParams: { invoiceId } });
    })();
  };
  const openJournal = (entryId: string): void => {
    void (async (): Promise<void> => {
      const { default: journal } =
        await import("@/chart-of-accounts/journal/[entryId]/get/definition");
      push(journal.GET, { urlPathParams: { entryId } });
    })();
  };
  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={t("review")} subtitle={t("intro")} />
      <FormAlertWidget field={{}} />
      {interactive && !responseOnly && (
        <>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={children.companyId}
            showPrefilled
            onValueChange={() =>
              form.setValue("evidenceIds", "", { shouldDirty: true })
            }
          />
          <SectionGroup title={t("sources")}>
            {evidenceIds.map((id, index) => (
              <Div
                key={id}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <Span className="min-w-0 break-all">
                  {pickedLabels.get(id) ??
                    t("selectedEvidence", {
                      number: new Intl.NumberFormat(
                        stableIntlLocale(locale),
                      ).format(index + 1),
                    })}
                </Span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    form.setValue(
                      "evidenceIds",
                      evidenceIds
                        .filter((selected) => selected !== id)
                        .join(","),
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                >
                  {t("removeEvidence")}
                </Button>
              </Div>
            ))}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={
                !companyId || evidenceIds.length >= maxEvidenceSelection
              }
              onClick={pickEvidence}
            >
              {t("selectEvidence")}
            </Button>
          </SectionGroup>
          <BooleanFieldWidget fieldName="dryRun" field={children.dryRun} />
          <SubmitButtonWidget
            field={{ text: "submit", className: "self-end" }}
          />
        </>
      )}
      {data && (
        <SectionGroup title={t("sources")}>
          {data.results.map((row) => (
            <Div
              key={row.id}
              className="flex flex-col gap-2 border-b py-3 last:border-b-0"
            >
              <Span className="font-medium">{t(row.status)}</Span>
              {interactive &&
                !responseOnly &&
                row.status === "feeNeedsBill" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openFeeEntry(row.id)}
                  >
                    {t("openFeeEntry")}
                  </Button>
                )}
              {interactive && !responseOnly && row.billId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (row.billId) {
                      openFeeBill(row.billId);
                    }
                  }}
                >
                  {t("openFeeBill")}
                </Button>
              )}
              {interactive && !responseOnly && row.invoiceId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (row.invoiceId) {
                      openInvoice(row.invoiceId);
                    }
                  }}
                >
                  {t("openInvoice")}
                </Button>
              )}
              {interactive && !responseOnly && row.journalEntryId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (row.journalEntryId) {
                      openJournal(row.journalEntryId);
                    }
                  }}
                >
                  {t("openJournal")}
                </Button>
              )}
              {row.creditsConsumed !== undefined &&
                row.creditsGranted !== undefined && (
                  <DetailGrid columns={2}>
                    <DetailField
                      label={t("creditsGranted")}
                      value={new Intl.NumberFormat(
                        stableIntlLocale(locale),
                      ).format(row.creditsGranted)}
                    />
                    <DetailField
                      label={t("creditsConsumed")}
                      value={new Intl.NumberFormat(
                        stableIntlLocale(locale),
                      ).format(row.creditsConsumed)}
                    />
                  </DetailGrid>
                )}
              {row.currency &&
                row.recognizedMinor !== undefined &&
                row.remainingLiabilityMinor !== undefined && (
                  <DetailGrid columns={2}>
                    <DetailField
                      label={t("recognizedRevenue")}
                      value={formatMoney(
                        row.recognizedMinor / 100,
                        row.currency,
                        locale,
                      )}
                    />
                    <DetailField
                      label={t("remainingLiability")}
                      value={formatMoney(
                        row.remainingLiabilityMinor / 100,
                        row.currency,
                        locale,
                      )}
                    />
                  </DetailGrid>
                )}
              {row.status === "ready" && row.currency && (
                <DetailGrid columns={3}>
                  {row.grossMinor !== undefined && (
                    <DetailField
                      label={t("gross")}
                      value={formatMoney(
                        row.grossMinor / 100,
                        row.currency,
                        locale,
                      )}
                    />
                  )}
                  {row.taxMinor !== undefined && (
                    <DetailField
                      label={t("tax")}
                      value={formatMoney(
                        row.taxMinor / 100,
                        row.currency,
                        locale,
                      )}
                    />
                  )}
                  {typeof row.feeMinor === "number" && (
                    <DetailField
                      label={t("fee")}
                      value={formatMoney(
                        row.feeMinor / 100,
                        row.currency,
                        locale,
                      )}
                    />
                  )}
                </DetailGrid>
              )}
              {(!interactive || responseOnly) &&
                (row.invoiceId || row.journalEntryId) && (
                  <DetailField
                    label={t("receipt")}
                    value={[row.invoiceId, row.journalEntryId]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                )}
            </Div>
          ))}
        </SectionGroup>
      )}
    </WidgetShell>
  );
}
