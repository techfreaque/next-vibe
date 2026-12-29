"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { BarChart3 } from "next-vibe/ui/components/icons/BarChart3";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useId } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import type { ExpiryStatus, LotStatus } from "../lots/enum";
import type definitions from "./definition";

function expiryPillVariant(
  status: ExpiryStatus,
): "success" | "warning" | "danger" | "muted" {
  if (status === "EXPIRED") {
    return "danger";
  }
  if (status === "EXPIRING_SOON") {
    return "warning";
  }
  if (status === "OK") {
    return "success";
  }
  return "muted";
}

function lotStatusVariant(
  status: LotStatus,
): "success" | "warning" | "danger" | "muted" {
  if (status === "OPEN") {
    return "success";
  }
  if (status === "QUARANTINED") {
    return "warning";
  }
  if (status === "EXPIRED") {
    return "danger";
  }
  return "muted";
}

export function InventoryValuationWidget({
  field: { children },
}: {
  field: typeof definitions.GET.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const asOf = form.watch("asOfDate");
  const asOfInputId = useId();

  useEffect(() => {
    if (!showActions || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [form, showActions, toolCompanyId]);

  const scoped =
    data && (companyId ?? data.scopeCompanyId) === data.scopeCompanyId
      ? data
      : undefined;

  const openReceiveLot = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../lots/receive/definition");
      navigation.push(def.POST);
    })();
  };

  const openConsumeFifo = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../lots/consume-fifo/definition");
      navigation.push(def.POST);
    })();
  };

  const openStockLevels = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../stock/list/definition");
      navigation.push(def.GET, { data: companyId ? { companyId } : undefined });
    })();
  };

  const openStocktake = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../stocktake/list/definition");
      navigation.push(def.GET, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const numberFormat = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  });

  const alertLots = (scoped?.lots ?? []).filter(
    (lot) =>
      lot.expiryStatus === "EXPIRED" || lot.expiryStatus === "EXPIRING_SOON",
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("report.title")}
        subtitle={t("report.description")}
        backButton={
          showActions && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("report.back")}
            </Button>
          ) : undefined
        }
        actions={
          showActions ? (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openStocktake}
              >
                {t("report.stocktakeAction")}
              </Button>
              {scoped && scoped.currencySummaries.length > 0 && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={openConsumeFifo}
                  >
                    {t("report.consumeFifoAction")}
                  </Button>
                  <Button type="button" size="sm" onClick={openReceiveLot}>
                    {t("report.receiveLotAction")}
                  </Button>
                </>
              )}
            </Div>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          {!toolCompanyId && (
            <DocumentScopePicker
              kind="company"
              required
              value={companyId}
              onSelect={(next) => {
                form.setValue("warehouseId", undefined, { shouldDirty: true });
                form.setValue("productId", undefined, { shouldDirty: true });
                form.setValue("companyId", next, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
          )}
          <EntityPickerFieldWidget
            fieldName="warehouseId"
            field={{ ...children.warehouseId, className: "min-w-40" }}
            listData={{ companyId }}
            showPrefilled
          />
          <EntityPickerFieldWidget
            fieldName="productId"
            field={{ ...children.productId, className: "min-w-40" }}
            listData={{ filters: { companyId } }}
            showPrefilled
          />
          <NumberFieldWidget
            fieldName="expiringWithinDays"
            field={{ ...children.expiringWithinDays, className: "min-w-40" }}
          />
          <Div className="flex flex-col gap-1">
            <Label htmlFor={asOfInputId}>{t("fields.asOfDate")}</Label>
            <DatePicker
              id={asOfInputId}
              aria-label={t("fields.asOfDate")}
              value={pickerDateFromUtcDay(asOf)}
              onChange={(date) =>
                form.setValue(
                  "asOfDate",
                  utcDayFromPickerDate(date)?.toISOString().slice(0, 10),
                  { shouldDirty: true },
                )
              }
              locale={locale}
              localizedDate
            />
          </Div>
        </Div>
      )}

      {!companyId && showActions ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="compact"
            icon={<BarChart3 className="h-5 w-5" />}
            title={t("report.pickCompany")}
          />
        </Div>
      ) : scoped ? (
        scoped.currencySummaries.length === 0 ? (
          <Div className="rounded-lg border border-dashed bg-card">
            <EmptyBlock
              size="compact"
              icon={<BarChart3 className="h-5 w-5" />}
              title={t("report.empty")}
              message={t("report.emptyHint")}
              secondaryAction={
                showActions
                  ? { label: t("report.stockLevels"), onClick: openStockLevels }
                  : undefined
              }
              action={
                showActions
                  ? {
                      label: t("report.receiveLotAction"),
                      onClick: openReceiveLot,
                    }
                  : undefined
              }
            />
          </Div>
        ) : (
          <Div className="flex flex-col gap-5">
            {scoped.view && <SenseDashboardWidget inline />}

            <SectionGroup title={t("report.expiryAlertSection")}>
              {alertLots.length === 0 ? (
                <EmptyBlock
                  size="compact"
                  title={t("report.expiryAlertEmpty", {
                    days: String(scoped.expiringWithinDaysOut),
                  })}
                />
              ) : (
                <RecordTable
                  label={t("report.expiryAlertSection")}
                  columns={[
                    { id: "lot", label: t("fields.lotNumber") },
                    { id: "product", label: t("fields.productName") },
                    { id: "warehouse", label: t("fields.warehouseName") },
                    { id: "expiresAt", label: t("fields.expiresAt") },
                    {
                      id: "quantity",
                      label: t("fields.quantity"),
                      numeric: true,
                    },
                    { id: "value", label: t("fields.value"), numeric: true },
                    { id: "expiryStatus", label: t("fields.expiryStatus") },
                  ]}
                  rows={alertLots.map((lot) => {
                    const lotCell = (
                      <Span className="font-mono font-medium">
                        {lot.lotNumber}
                      </Span>
                    );
                    const expiryStatusCell = (
                      <StatusPill
                        status={lot.expiryStatus}
                        variant={expiryPillVariant(lot.expiryStatus)}
                        label={t(`expiryStatus.${lot.expiryStatus}`)}
                      />
                    );
                    return {
                      id: lot.id,
                      cells: {
                        lot: lotCell,
                        product: lot.productName,
                        warehouse: lot.binCode
                          ? `${lot.warehouseName} / ${lot.binCode}`
                          : lot.warehouseName,
                        expiresAt: lot.expiresAt
                          ? formatDocDate(lot.expiresAt, locale)
                          : "-",
                        quantity: numberFormat.format(lot.remainingQty),
                        value: formatMoney(
                          lot.totalValueCents / 100,
                          lot.currency,
                          locale,
                        ),
                        expiryStatus: expiryStatusCell,
                      },
                    };
                  })}
                  compact={
                    <Div className="flex flex-col gap-2">
                      {alertLots.map((lot) => (
                        <ListItem
                          key={lot.id}
                          title={`${lot.lotNumber} · ${lot.productName}`}
                          subtitle={
                            lot.expiresAt
                              ? formatDocDate(lot.expiresAt, locale)
                              : "-"
                          }
                          meta={formatMoney(
                            lot.totalValueCents / 100,
                            lot.currency,
                            locale,
                          )}
                          badges={
                            <StatusPill
                              status={lot.expiryStatus}
                              variant={expiryPillVariant(lot.expiryStatus)}
                              label={t(`expiryStatus.${lot.expiryStatus}`)}
                            />
                          }
                        />
                      ))}
                    </Div>
                  }
                />
              )}
            </SectionGroup>

            <SectionGroup title={t("report.lotSection")}>
              <RecordTable
                label={t("report.lotSection")}
                columns={[
                  { id: "lot", label: t("fields.lotNumber") },
                  { id: "product", label: t("fields.productName") },
                  { id: "location", label: t("fields.warehouseName") },
                  { id: "age", label: t("fields.ageDays"), numeric: true },
                  {
                    id: "quantity",
                    label: t("fields.quantity"),
                    numeric: true,
                  },
                  {
                    id: "unitCost",
                    label: t("fields.unitCost"),
                    numeric: true,
                  },
                  { id: "value", label: t("fields.value"), numeric: true },
                  { id: "expiry", label: t("fields.expiryStatus") },
                  { id: "status", label: t("fields.status") },
                ]}
                rows={scoped.lots.map((lot) => {
                  const lotCell = (
                    <Div className="flex flex-col">
                      <Span className="font-mono font-medium">
                        {lot.lotNumber}
                      </Span>
                      {lot.serialNumber && (
                        <Span className="font-mono text-xs text-muted-foreground">
                          {lot.serialNumber}
                        </Span>
                      )}
                    </Div>
                  );
                  const expiryCell = (
                    <StatusPill
                      status={lot.expiryStatus}
                      variant={expiryPillVariant(lot.expiryStatus)}
                      label={t(`expiryStatus.${lot.expiryStatus}`)}
                    />
                  );
                  const statusCell = (
                    <StatusPill
                      status={lot.status}
                      variant={lotStatusVariant(lot.status)}
                      label={t(`lotStatus.${lot.status}`)}
                    />
                  );
                  return {
                    id: lot.id,
                    cells: {
                      lot: lotCell,
                      product: lot.productName,
                      location: lot.binCode
                        ? `${lot.warehouseName} / ${lot.binCode}`
                        : lot.warehouseName,
                      age: `${lot.ageDays} (${t(`buckets.${lot.ageingBucket}`)})`,
                      quantity: numberFormat.format(lot.remainingQty),
                      unitCost: formatMoney(
                        lot.unitCostCents / 100,
                        lot.currency,
                        locale,
                      ),
                      value: formatMoney(
                        lot.totalValueCents / 100,
                        lot.currency,
                        locale,
                      ),
                      expiry: expiryCell,
                      status: statusCell,
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {scoped.lots.map((lot) => (
                      <ListItem
                        key={lot.id}
                        title={`${lot.lotNumber} · ${lot.productName}`}
                        subtitle={`${lot.warehouseName} · ${t(`buckets.${lot.ageingBucket}`)}`}
                        meta={formatMoney(
                          lot.totalValueCents / 100,
                          lot.currency,
                          locale,
                        )}
                        badges={
                          <StatusPill
                            status={lot.expiryStatus}
                            variant={expiryPillVariant(lot.expiryStatus)}
                            label={t(`expiryStatus.${lot.expiryStatus}`)}
                          />
                        }
                      />
                    ))}
                  </Div>
                }
              />
            </SectionGroup>
          </Div>
        )
      ) : null}
    </WidgetShell>
  );
}
