"use client";

import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SlotPortal } from "next-vibe/ui/components/slot-portal";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { LandingSlotContext } from "next-vibe/unified-ui/_shared/landing-slot";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useContext } from "react";

import { billStatusDisplay, formatMoneyTotals } from "../vendor/spend-display";
import type definition from "./definition";

function renderBillStatus(status: string, label: string): JSX.Element {
  return (
    <StatusPill
      status={status}
      variant={billStatusDisplay(status).variant}
      label={label}
    />
  );
}

export function PurchasingDashboardWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const embedded = useWidgetResponseOnly() && interactive;
  const below = useContext(LandingSlotContext);
  const companyId = useWidgetForm<typeof definition.GET>().watch("companyId");
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();

  const handleNewPo = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("../order/create/definition"),
        import("../order/[poId]/get/definition"),
      ]);
      navigation.push(createDef.default.POST, {
        data: { companyId },
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            poId: responseData.result.id,
          }),
        },
      });
    })();
  };

  const handleAllPos = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../order/list/definition");
      navigation.push(def.default.GET, { data: { companyId } });
    })();
  };

  const handleVendors = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      // Suppliers live in the address book, the one list for both apps.
      const [def, { PartnerRoleFilter }] = await Promise.all([
        import("@/contacts/partner/list/definition"),
        import("@/contacts/enum"),
      ]);
      navigation.push(def.default.GET, {
        data: { companyId, role: PartnerRoleFilter.VENDOR },
      });
    })();
  };

  const handleNewVendor = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("../vendor/create/definition"),
        import("../vendor/[vendorId]/get/definition"),
      ]);
      navigation.push(createDef.default.POST, {
        data: { companyId },
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            vendorId: responseData.id,
          }),
        },
      });
    })();
  };

  const openVendor = (vendorId: string): void => {
    void import("../vendor/[vendorId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { vendorId } }),
    );
  };

  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { billId } }),
    );
  };

  const handleAllBills = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void import("@/payment/bill/list/definition").then((mod) =>
      navigation.push(mod.default.GET, { data: { companyId } }),
    );
  };

  if (!data) {
    return <LoadingBlock message={t("dashboard.get.widget.loading")} />;
  }
  const year = String(data.spendPeriodYear ?? "");
  const topVendors = data.topVendors ?? [];
  const recentBills = data.recentBills ?? [];
  const hasSpend =
    topVendors.length > 0 ||
    recentBills.length > 0 ||
    Boolean(data.bankPaymentCountYear);
  const expectedDate = (
    date: string | null,
    overdue?: boolean,
  ): JSX.Element | null =>
    date ? (
      <Span className={overdue ? "font-medium text-destructive" : undefined}>
        {formatDocDate(date, locale)}
      </Span>
    ) : null;
  const dueCount = data.dueThisWeekCount;
  const openOrder = (poId: string): void => {
    void import("../order/[poId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { poId } }),
    );
  };
  const spend: JSX.Element = (
    <Div className="flex min-w-0 flex-col gap-4">
      <MetricGrid
        columns={4}
        className={
          embedded
            ? "grid-cols-2 gap-2 [&>*]:px-3 [&>*]:py-2.5 [&>*>div:first-child>span]:whitespace-normal"
            : undefined
        }
      >
        <MetricCard
          label={t("spend.paidMonth")}
          value={formatMoneyTotals(data.spendMonth, locale)}
          wrapLabel
        />
        <MetricCard
          label={t("spend.paidYear", { year })}
          value={formatMoneyTotals(data.spendYear, locale)}
          description={
            data.bankPaymentCountYear
              ? `${t("spend.bankPayments")}: ${data.bankPaymentCountYear}`
              : undefined
          }
          wrapLabel
        />
        <MetricCard
          label={t("spend.billsYear", { year })}
          value={data.billCountYear ?? 0}
          onClick={interactive ? () => handleAllBills() : undefined}
          wrapLabel
        />
        <MetricCard
          label={t("spend.withoutBill")}
          value={data.paymentsWithoutBillYear ?? 0}
          description={t("spend.withoutBillHint", { year })}
          variant={data.paymentsWithoutBillYear ? "warning" : "default"}
          wrapLabel
        />
      </MetricGrid>
      {!hasSpend ? (
        <Div className="rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
          {t("spend.noSpend", { year })}
        </Div>
      ) : (
        <Div className="grid gap-4 @4xl:grid-cols-2">
          <Div className="flex min-w-0 flex-col gap-2">
            <Span className="text-base font-semibold">
              {t("spend.topVendors", { year })}
            </Span>
            <RecordTable
              label={t("spend.topVendors", { year })}
              columns={[
                { id: "supplier", label: t("spend.colSupplier") },
                { id: "bills", label: t("spend.colBills"), numeric: true },
                {
                  id: "missing",
                  label: t("spend.colMissing"),
                  numeric: true,
                },
                { id: "paid", label: t("spend.sortSpend"), numeric: true },
              ]}
              rows={topVendors.map((row) => ({
                id: row.vendorId,
                onOpen: interactive
                  ? () => openVendor(row.vendorId)
                  : undefined,
                cells: {
                  supplier: row.name,
                  bills: row.billCount,
                  missing: row.paymentsWithoutBill ? (
                    <Span className="font-medium text-warning">
                      {row.paymentsWithoutBill}
                    </Span>
                  ) : (
                    0
                  ),
                  paid:
                    formatMoneyTotals(row.paid, locale) ??
                    formatMoneyTotals(row.billed, locale) ??
                    "-",
                },
              }))}
              compact={
                <Div className="divide-y rounded-lg border bg-card">
                  {topVendors.map((row) => (
                    <ListItem
                      key={row.vendorId}
                      title={row.name}
                      subtitle={`${t("spend.colBills")} ${row.billCount} · ${t("spend.colMissing")} ${row.paymentsWithoutBill}`}
                      meta={
                        <Span className="tabular-nums">
                          {formatMoneyTotals(row.paid, locale) ??
                            formatMoneyTotals(row.billed, locale) ??
                            "-"}
                        </Span>
                      }
                      onClick={
                        interactive ? () => openVendor(row.vendorId) : undefined
                      }
                    />
                  ))}
                </Div>
              }
            />
          </Div>
          <Div className="flex min-w-0 flex-col gap-2">
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <Span className="text-base font-semibold">
                {t("spend.recentBills")}
              </Span>
              {interactive && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleAllBills}
                >
                  {t("spend.allBills")}
                </Button>
              )}
            </Div>
            <RecordTable
              label={t("spend.recentBills")}
              columns={[
                { id: "date", label: t("spend.colDate") },
                { id: "supplier", label: t("spend.colSupplier") },
                { id: "status", label: t("spend.colStatus") },
                { id: "total", label: t("spend.colTotal"), numeric: true },
              ]}
              rows={recentBills.map((row) => {
                const status = billStatusDisplay(row.status);
                return {
                  id: row.id,
                  onOpen: interactive ? () => openBill(row.id) : undefined,
                  cells: {
                    date: formatDocDate(row.date, locale),
                    supplier: row.number
                      ? `${row.supplier} · ${row.number}`
                      : row.supplier,
                    status: renderBillStatus(row.status, t(status.key)),
                    total: formatMoney(row.total, row.currency, locale),
                  },
                };
              })}
              compact={
                <Div className="divide-y rounded-lg border bg-card">
                  {recentBills.map((row) => (
                    <ListItem
                      key={row.id}
                      title={row.supplier}
                      subtitle={[formatDocDate(row.date, locale), row.number]
                        .filter(Boolean)
                        .join(" · ")}
                      meta={
                        <Span className="tabular-nums">
                          {formatMoney(row.total, row.currency, locale)}
                        </Span>
                      }
                      onClick={interactive ? () => openBill(row.id) : undefined}
                    />
                  ))}
                </Div>
              }
            />
          </Div>
        </Div>
      )}
    </Div>
  );
  return (
    <WidgetShell
      layout={embedded ? "compact" : "page"}
      padding={embedded ? "none" : "md"}
    >
      {!embedded && (
        <WidgetHeader
          size="page"
          title={t("dashboard.get.title")}
          subtitle={t("dashboard.get.description")}
          actions={
            interactive && (
              <Button type="button" size="sm" onClick={handleNewPo}>
                {t("dashboard.get.widget.navNewPo")}
              </Button>
            )
          }
        />
      )}
      {below ? <SlotPortal target={below}>{spend}</SlotPortal> : spend}
      <MetricGrid
        columns={4}
        className={
          embedded
            ? "grid-cols-2 gap-2 [&>*]:px-3 [&>*]:py-2.5 [&>*>div:first-child>span]:whitespace-normal"
            : undefined
        }
      >
        <MetricCard
          label={t("dashboard.get.widget.kpiDraft")}
          value={data.draftCount}
        />
        <MetricCard
          label={t("dashboard.get.widget.kpiConfirmed")}
          value={data.confirmedCount}
        />
        <MetricCard
          label={t("dashboard.get.widget.kpiAwaitingReceipt")}
          value={data.awaitingReceiptCount}
          variant={data.overdueDeliveryCount ? "warning" : "default"}
        />
        <MetricCard
          label={t("dashboard.get.widget.kpiActiveVendors")}
          value={data.activeVendorCount}
        />
      </MetricGrid>
      {data.moneyByCurrency?.map((row) => (
        <Div
          key={row.currency}
          className={
            embedded
              ? "grid min-w-0 grid-cols-2 gap-2 [&>*]:px-3 [&>*]:py-2.5 [&>*>div:first-child>span]:whitespace-normal [&>*>div:nth-child(2)>span]:break-words [&>*>div:nth-child(2)>span]:text-base @sm:[&>*>div:nth-child(2)>span]:text-lg @2xl:[&>*>div:nth-child(2)>span]:text-2xl"
              : "grid gap-3 @md:grid-cols-2"
          }
        >
          <MetricCard
            label={`${t("dashboard.get.widget.openValue")} · ${row.currency}`}
            value={formatMoney(row.openValue, row.currency, locale)}
          />
          <MetricCard
            label={`${t("dashboard.get.widget.settledBills")} · ${row.currency}`}
            value={formatMoney(row.settledBills, row.currency, locale)}
          />
        </Div>
      ))}
      {data.deliveries && (
        <Div className="flex flex-col gap-2">
          <Div className="flex flex-wrap items-center justify-between gap-2">
            <Span className="text-base font-semibold">
              {t("dashboard.get.widget.deliveries")}
            </Span>
            {Boolean(data.overdueDeliveryCount) && (
              <Span className="text-sm font-medium text-destructive">{`${t("dashboard.get.widget.overdue")} · ${data.overdueDeliveryCount}`}</Span>
            )}
            {dueCount > 0 && (
              <Span className="text-sm font-medium text-warning">
                {`${t("dashboard.get.widget.dueSeven")} · ${dueCount}`}
              </Span>
            )}
          </Div>
          {data.deliveries.length === 0 ? (
            <Div className="rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
              {t("dashboard.get.widget.noDeliveries")}
            </Div>
          ) : (
            <RecordTable
              label={t("dashboard.get.widget.deliveries")}
              columns={[
                { id: "order", label: t("dashboard.get.widget.order") },
                { id: "supplier", label: t("dashboard.get.widget.supplier") },
                { id: "date", label: t("dashboard.get.widget.expected") },
                {
                  id: "total",
                  label: t("dashboard.get.widget.orderTotal"),
                  numeric: true,
                },
              ]}
              rows={data.deliveries.map((row) => ({
                id: row.id,
                cells: {
                  order: interactive ? (
                    <Button
                      size="sm"
                      type="button"
                      variant="ghost"
                      onClick={() => openOrder(row.id)}
                    >
                      {row.number}
                    </Button>
                  ) : (
                    row.number
                  ),
                  supplier: row.supplier,
                  date: expectedDate(row.expected, row.overdue),
                  total: formatMoney(row.total, row.currency, locale),
                },
              }))}
              compact={
                <Div className="divide-y rounded-lg border bg-card">
                  {data.deliveries.map((row) => (
                    <ListItem
                      key={row.id}
                      title={row.number}
                      subtitle={[
                        row.supplier,
                        row.expected && formatDocDate(row.expected, locale),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      meta={
                        <Span className="tabular-nums">
                          {formatMoney(row.total, row.currency, locale)}
                        </Span>
                      }
                      onClick={
                        interactive ? () => openOrder(row.id) : undefined
                      }
                    />
                  ))}
                </Div>
              }
            />
          )}
        </Div>
      )}
      {interactive && !embedded && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAllPos}
          >
            {t("dashboard.get.widget.navAllPos")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleVendors}
          >
            {t("dashboard.get.widget.navVendors")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleNewVendor}
          >
            {t("dashboard.get.widget.navNewVendor")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
