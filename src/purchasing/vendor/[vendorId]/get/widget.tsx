"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  AdminRecordDetail,
  type AdminRecordFact,
} from "next-vibe/unified-ui/_shared/admin-record-detail";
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
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";
import { z } from "zod";

import { RecordVendorPricesPanel } from "../../../vendor-price/list/widget";
import { billStatusDisplay, formatMoneyTotals } from "../../spend-display";
import deactivateDefinition from "../deactivate/definition";
import { RecordVendorMailBindingsPanel } from "../mail-bindings/widget";
import type definition from "./definition";
import type { VendorGetResponseOutput } from "./definition";

type VendorResult = VendorGetResponseOutput["result"];

function renderPill(
  status: string,
  variant: StatusPillVariant,
  label: string,
): JSX.Element {
  return <StatusPill status={status} variant={variant} label={label} />;
}

/** This supplier's bills and the bank payments made to it. */
function VendorSpendPanels({
  result,
  interactive,
  onOpenBill,
  t,
  locale,
}: {
  result: VendorResult;
  interactive: boolean;
  onOpenBill: (billId: string) => void;
  t: ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;
  locale: ReturnType<typeof useWidgetLocale>;
}): JSX.Element {
  const bills = result.bills ?? [];
  const payments = result.bankPayments ?? [];
  return (
    <Div className="flex flex-col gap-4">
      <Div className="flex min-w-0 flex-col gap-2">
        <Span className="text-base font-semibold">{t("spend.bills")}</Span>
        {bills.length === 0 ? (
          <Div className="rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            {t("spend.noBills")}
          </Div>
        ) : (
          <RecordTable
            label={t("spend.bills")}
            columns={[
              { id: "date", label: t("spend.colDate") },
              { id: "number", label: t("spend.colNumber") },
              { id: "status", label: t("spend.colStatus") },
              { id: "total", label: t("spend.colTotal"), numeric: true },
            ]}
            rows={bills.map((row) => {
              const status = billStatusDisplay(row.status);
              return {
                id: row.id,
                onOpen: interactive ? () => onOpenBill(row.id) : undefined,
                cells: {
                  date: formatDocDate(row.date, locale),
                  number: row.number ?? "-",
                  status: renderPill(row.status, status.variant, t(status.key)),
                  total: formatMoney(row.total, row.currency, locale),
                },
              };
            })}
            compact={
              <Div className="divide-y rounded-lg border bg-card">
                {bills.map((row) => (
                  <ListItem
                    key={row.id}
                    title={row.number ?? formatDocDate(row.date, locale)}
                    subtitle={[
                      formatDocDate(row.date, locale),
                      t(billStatusDisplay(row.status).key),
                    ].join(" · ")}
                    meta={
                      <Span className="tabular-nums">
                        {formatMoney(row.total, row.currency, locale)}
                      </Span>
                    }
                    onClick={interactive ? () => onOpenBill(row.id) : undefined}
                  />
                ))}
              </Div>
            }
          />
        )}
      </Div>
      <Div className="flex min-w-0 flex-col gap-2">
        <Span className="text-base font-semibold">
          {t("spend.bankPayments")}
        </Span>
        {payments.length === 0 ? (
          <Div className="flex flex-col gap-1 rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            <Span>{t("spend.noPayments")}</Span>
            <Span className="text-xs">{t("spend.noPaymentsHint")}</Span>
          </Div>
        ) : (
          <RecordTable
            label={t("spend.bankPayments")}
            columns={[
              { id: "date", label: t("spend.colDate") },
              { id: "text", label: t("spend.colText") },
              { id: "bill", label: t("spend.colBills") },
              { id: "amount", label: t("spend.colAmount"), numeric: true },
            ]}
            rows={payments.map((row) => {
              const billId = row.billId;
              return {
                id: row.id,
                onOpen:
                  interactive && billId ? () => onOpenBill(billId) : undefined,
                cells: {
                  date: formatDocDate(row.bookedDate, locale),
                  text: row.text || "-",
                  bill: renderPill(
                    billId ? "linked" : "missing",
                    billId ? "success" : "warning",
                    t(billId ? "spend.billLinked" : "spend.billMissing"),
                  ),
                  amount: formatMoney(row.amount, row.currency, locale),
                },
              };
            })}
            compact={
              <Div className="divide-y rounded-lg border bg-card">
                {payments.map((row) => {
                  const billId = row.billId;
                  return (
                    <ListItem
                      key={row.id}
                      title={formatMoney(row.amount, row.currency, locale)}
                      subtitle={[
                        formatDocDate(row.bookedDate, locale),
                        t(billId ? "spend.billLinked" : "spend.billMissing"),
                        row.text,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      onClick={
                        interactive && billId
                          ? () => onOpenBill(billId)
                          : undefined
                      }
                    />
                  );
                })}
              </Div>
            }
          />
        )}
      </Div>
    </Div>
  );
}

export function VendorGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const result = useWidgetValue<typeof definition.GET>()?.result;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const form = useWidgetForm<typeof definition.GET>();
  const requestedId = form?.watch("vendorId");
  const vendorId = result?.id ?? "";
  const deactivateOptions = useMemo(
    () => ({ create: { urlPathParams: { vendorId } } }),
    [vendorId],
  );
  const deactivate = useEndpoint(
    deactivateDefinition,
    deactivateOptions,
    logger,
    user,
  ).create;
  const deactivateFailed = deactivate?.response?.success === false;
  // The record refetch can return the cached row; trust the action result.
  const isActive =
    result?.isActive === true && deactivate?.response?.success !== true;

  const back = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    void import("../../list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result?.companyId },
      }),
    );
  };
  const backButton = interactive && (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="self-start gap-1.5 -ml-2"
      onClick={back}
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      {t("vendorGet.get.widget.backToList")}
    </Button>
  );

  const edit = (): void => {
    if (!result) {
      return;
    }
    void import("../update/definition").then((mod) =>
      navigation.push(mod.default.PATCH, {
        urlPathParams: { vendorId: result.id },
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => void read?.refetch(),
      }),
    );
  };
  const runDeactivate = (): void => {
    if (!deactivate) {
      return;
    }
    void (async (): Promise<void> => {
      if (await deactivate.submitForm()) {
        await read?.refetch();
      }
    })();
  };
  const createOrder = (): void => {
    if (!result) {
      return;
    }
    void import("../../../order/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, vendorId: result.id },
      }),
    );
  };
  const uploadInvoice = (): void => {
    if (!result) {
      return;
    }
    void import("@/finance/supplier-evidence/upload/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, vendorId: result.id },
      }),
    );
  };
  const viewOrders = (): void => {
    if (!result) {
      return;
    }
    void import("../../../order/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, vendorId: result.id },
      }),
    );
  };

  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { billId } }),
    );
  };
  const spendYear = String(result?.spendYear ?? "");
  const overview = result ? (
    <MetricGrid columns={4}>
      <MetricCard
        label={t("spend.paidYear", { year: spendYear })}
        value={formatMoneyTotals(result.paidFromBankYear, locale)}
        wrapLabel
      />
      <MetricCard
        label={t("spend.billTotals")}
        value={formatMoneyTotals(result.billTotalsYear, locale)}
        wrapLabel
      />
      <MetricCard
        label={t("spend.billsYear", { year: spendYear })}
        value={result.billCountYear ?? 0}
        wrapLabel
      />
      <MetricCard
        label={t("spend.withoutBill")}
        value={result.paymentsWithoutBillYear ?? 0}
        variant={result.paymentsWithoutBillYear ? "warning" : "default"}
        wrapLabel
      />
    </MetricGrid>
  ) : undefined;

  const address = result
    ? [
        result.addressLine1,
        result.addressLine2,
        [result.postalCode, result.city, result.region]
          .filter(Boolean)
          .join(" "),
        result.country,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  const facts: AdminRecordFact[] = result
    ? [
        ...(result.orderCount !== undefined
          ? [
              {
                key: "orders",
                label: t("vendorGet.get.widget.orderCount"),
                value: result.orderCount.toLocaleString(
                  stableIntlLocale(locale),
                ),
              },
            ]
          : []),
        ...(result.receivingCount !== undefined
          ? [
              {
                key: "receiving",
                label: t("vendorGet.get.widget.receivingCount"),
                value: result.receivingCount.toLocaleString(
                  stableIntlLocale(locale),
                ),
              },
            ]
          : []),
        {
          key: "terms",
          label: t("vendorGet.get.widget.paymentTerms"),
          value:
            result.defaultPaymentTermsDays === null
              ? undefined
              : result.defaultPaymentTermsDays === 0
                ? t("vendorGet.get.widget.dueOnReceipt")
                : t("vendorGet.get.widget.netDays", {
                    days: result.defaultPaymentTermsDays.toLocaleString(
                      stableIntlLocale(locale),
                    ),
                  }),
        },
        {
          key: "currency",
          label: t("vendorGet.get.response.defaultCurrency"),
          value: result.defaultCurrency,
        },
        {
          key: "supplierVat",
          label: t("defaultTaxRate.label"),
          value: result.defaultTaxRateName ?? undefined,
        },
        {
          key: "bankNames",
          label: t("bankCounterpartyNames.label"),
          value: result.bankCounterpartyNames.join(", ") || undefined,
          className: "@sm:col-span-2 @lg:col-span-3",
        },
        {
          key: "vat",
          label: t("vendorGet.get.response.vatNumber"),
          value: result.vatNumber ?? undefined,
        },
        {
          key: "phone",
          label: t("vendorGet.get.response.phone"),
          value: result.phone ?? undefined,
        },
        {
          key: "email",
          label: t("vendorGet.get.response.email"),
          value: result.email ?? undefined,
          className: "@sm:col-span-2 @lg:col-span-3",
        },
        {
          key: "address",
          label: t("vendorGet.get.widget.address"),
          value: address || undefined,
        },
        {
          key: "website",
          label: t("vendorGet.get.response.website"),
          value: result.website ?? undefined,
        },
        {
          key: "tax",
          label: t("vendorGet.get.response.taxId"),
          value: result.taxId ?? undefined,
        },
        {
          key: "notes",
          label: t("vendorGet.get.response.notes"),
          value: result.notes ?? undefined,
        },
      ].filter((fact) => fact.value !== undefined && fact.value !== "")
    : [];

  if (
    !result &&
    response?.success !== false &&
    !z.uuid().safeParse(requestedId).success
  ) {
    return (
      <AdminRecordDetail
        title={t("vendorGet.get.titleShort")}
        backButton={backButton}
      >
        <EntityPickerFieldWidget
          fieldName="vendorId"
          field={field.children.vendorId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "vendorGet.get.widget.select" }}
        />
      </AdminRecordDetail>
    );
  }

  return (
    <AdminRecordDetail
      title={result?.name ?? t("vendorGet.get.titleShort")}
      subtitle={
        result
          ? [result.code, result.companyName].filter(Boolean).join(" · ") ||
            undefined
          : undefined
      }
      status={
        result
          ? {
              status: isActive ? "active" : "inactive",
              label: t(
                isActive
                  ? "vendorList.get.widget.active"
                  : "vendorList.get.widget.inactive",
              ),
              variant: isActive ? "success" : "muted",
            }
          : undefined
      }
      backButton={backButton}
      primaryAction={
        interactive && isActive
          ? {
              key: "order",
              label: t("vendorGet.get.widget.createOrder"),
              icon: <Plus className="size-4" aria-hidden="true" />,
              onClick: createOrder,
            }
          : undefined
      }
      secondaryActions={
        interactive && result
          ? [
              {
                key: "upload-invoice",
                label: t("vendorGet.get.widget.uploadInvoice"),
                onClick: uploadInvoice,
              },
              {
                key: "orders",
                label: t("vendorGet.get.widget.viewOrders"),
                onClick: viewOrders,
              },
              {
                key: "edit",
                label: t("vendorGet.get.widget.edit"),
                icon: <Pencil className="size-4" aria-hidden="true" />,
                onClick: edit,
              },
            ]
          : undefined
      }
      moreActions={
        interactive && isActive && deactivate
          ? [
              {
                key: "deactivate",
                label: t("vendorGet.get.widget.deactivate"),
                destructive: true,
                disabled: deactivate.isSubmitting,
                onClick: runDeactivate,
                confirm: {
                  title: t("vendorGet.get.widget.deactivateTitle", {
                    name: result.name,
                  }),
                  message: t("vendorGet.get.widget.deactivateMessage"),
                  confirmLabel: t("vendorGet.get.widget.deactivate"),
                },
              },
            ]
          : undefined
      }
      feedback={
        deactivateFailed ? (
          <ResultBanner
            variant="danger"
            title={t("vendorGet.get.widget.deactivateFailed")}
            message={deactivate?.response?.message}
          />
        ) : undefined
      }
      facts={facts}
      overview={overview}
      technicalDetails={
        result
          ? [
              {
                key: "id",
                label: t("vendorGet.get.vendorId.label"),
                value: result.id,
              },
            ]
          : undefined
      }
      state={
        result
          ? { kind: "ready" }
          : response?.success === false
            ? {
                kind: "error",
                title: t("vendorGet.get.widget.loadFailed"),
                message: response.message,
                action:
                  read && interactive
                    ? {
                        label: t("vendorGet.get.widget.retry"),
                        onClick: () => void read.refetch(),
                      }
                    : undefined,
                secondaryAction: interactive
                  ? {
                      label: t("vendorGet.get.widget.backToList"),
                      onClick: back,
                    }
                  : undefined,
              }
            : { kind: "loading", label: t("vendorGet.get.widget.loading") }
      }
    >
      {result ? (
        <VendorSpendPanels
          result={result}
          interactive={interactive}
          onOpenBill={openBill}
          t={t}
          locale={locale}
        />
      ) : null}
      {interactive && result ? (
        <>
          <RecordVendorPricesPanel
            companyId={result.companyId}
            vendorId={result.id}
          />
          <RecordVendorMailBindingsPanel vendorId={result.id} />
        </>
      ) : null}
    </AdminRecordDetail>
  );
}
