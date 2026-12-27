"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Wallet } from "next-vibe/ui/components/icons/Wallet";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import type definitions from "./definition";
import type { WALLET_STATUSES } from "./definition";

type WalletStatus = (typeof WALLET_STATUSES)[number];

function statusVariant(
  status: WalletStatus,
): "success" | "warning" | "danger" | "muted" {
  if (status === "ok") {
    return "success";
  }
  if (status === "low") {
    return "warning";
  }
  if (status === "out") {
    return "danger";
  }
  return "muted";
}

export function DigitalStockWidget(): JSX.Element {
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
  const [currentYear] = useState(() => new Date().getFullYear());
  const year = form.watch("year") ?? data?.yearOut ?? currentYear;
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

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
  const currency = scoped?.currency ?? "EUR";
  const quantity = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 2,
  });
  const amount = (value: number | null): string =>
    value === null ? "-" : formatMoney(value, currency, locale);
  const units = (value: number | null, unit: string): string =>
    value === null
      ? "-"
      : unit === "usd"
        ? formatMoney(value, "USD", locale)
        : `${quantity.format(value)} ${t("get.creditsUnit")}`;
  const monthLabel = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  const setYear = (next: number): void => {
    form.setValue("year", next, { shouldDirty: true, shouldValidate: true });
  };

  const wallets = scoped?.wallets ?? [];
  const empty = scoped && wallets.length === 0 && scoped.products.length === 0;
  const source =
    selectedSource && wallets.some((w) => w.source === selectedSource)
      ? selectedSource
      : (wallets[0]?.source ?? null);
  const months = (scoped?.movements ?? []).filter((m) => m.source === source);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={empty ? undefined : t("get.description")}
        backButton={
          showActions && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("get.back")}
            </Button>
          ) : undefined
        }
        actions={
          showActions ? (
            <Div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={String(year - 1)}
                onClick={() => setYear(year - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Span className="min-w-14 text-center font-medium tabular-nums">
                {year}
              </Span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={String(year + 1)}
                disabled={year >= currentYear}
                onClick={() => setYear(year + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Div>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && !toolCompanyId && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(next) => {
              form.setValue("companyId", next, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
          />
        </Div>
      )}

      {!companyId && showActions ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="compact"
            icon={<Wallet className="h-5 w-5" />}
            title={t("get.pickCompany")}
          />
        </Div>
      ) : empty ? (
        <EmptyBlock
          icon={<Wallet className="h-5 w-5" />}
          title={t("get.empty")}
        />
      ) : scoped ? (
        <Div className="flex flex-col gap-5">
          {wallets.length > 0 && (
            <>
              <MetricGrid columns={4}>
                <MetricCard
                  label={t("fields.walletValue")}
                  value={amount(scoped.walletValue)}
                  variant="info"
                />
                <MetricCard
                  label={t("fields.prepaidLedgerBalance")}
                  value={amount(scoped.prepaidLedgerBalance)}
                />
                <MetricCard
                  label={t("fields.unbookedPrepaid")}
                  value={amount(scoped.unbookedPrepaid)}
                  variant="info"
                />
                <MetricCard
                  label={t("fields.lowCount")}
                  value={scoped.lowCount}
                  variant={scoped.lowCount > 0 ? "warning" : "success"}
                />
              </MetricGrid>
              <Span className="text-sm text-muted-foreground">
                {Math.abs(scoped.unbookedPrepaid) >= 0.01
                  ? t("get.tieHint")
                  : t("get.tieOk")}
              </Span>

              <SectionGroup
                title={t("get.walletsSection")}
                subtitle={t("get.walletsHint")}
              >
                <RecordTable
                  label={t("get.walletsSection")}
                  columns={[
                    { id: "provider", label: t("fields.provider") },
                    {
                      id: "balance",
                      label: t("fields.balance"),
                      numeric: true,
                    },
                    { id: "value", label: t("fields.value"), numeric: true },
                    {
                      id: "reorderPoint",
                      label: t("fields.reorderPoint"),
                      numeric: true,
                    },
                    { id: "status", label: t("fields.status") },
                    { id: "lastReading", label: t("fields.lastReading") },
                  ]}
                  rows={wallets.map((wallet) => {
                    const providerCell = (
                      <Div className="flex flex-col">
                        <Span className="font-medium">{wallet.label}</Span>
                        {wallet.autoTopUp && (
                          <Span className="text-xs text-muted-foreground">
                            {t("get.autoTopUp")}
                          </Span>
                        )}
                      </Div>
                    );
                    const statusCell = (
                      <StatusPill
                        status={wallet.status}
                        variant={statusVariant(wallet.status)}
                        label={t(`status.${wallet.status}`)}
                      />
                    );
                    return {
                      id: wallet.source,
                      onOpen: () => setSelectedSource(wallet.source),
                      cells: {
                        provider: providerCell,
                        balance: units(wallet.balance, wallet.unit),
                        value:
                          wallet.unitCost === null
                            ? t("get.noValue")
                            : amount(wallet.value),
                        reorderPoint: units(wallet.reorderPoint, wallet.unit),
                        status: statusCell,
                        lastReading: wallet.lastReadingAt
                          ? new Date(wallet.lastReadingAt).toLocaleString(
                              stableIntlLocale(locale),
                            )
                          : "-",
                      },
                    };
                  })}
                  compact={
                    <Div className="flex flex-col gap-2">
                      {wallets.map((wallet) => (
                        <ListItem
                          key={wallet.source}
                          title={wallet.label}
                          subtitle={`${units(wallet.balance, wallet.unit)} · ${t(`status.${wallet.status}`)}`}
                          meta={
                            wallet.unitCost === null
                              ? t("get.noValue")
                              : amount(wallet.value)
                          }
                          onClick={() => setSelectedSource(wallet.source)}
                        />
                      ))}
                    </Div>
                  }
                />
              </SectionGroup>
            </>
          )}

          {wallets.length > 0 && (
            <SectionGroup
              title={t("get.movementsSection")}
              subtitle={t("get.movementsHint")}
            >
              <Div className="flex flex-col gap-3">
                <Div className="flex flex-wrap gap-2">
                  {wallets.map((wallet) => (
                    <Button
                      key={wallet.source}
                      type="button"
                      size="sm"
                      variant={wallet.source === source ? "default" : "outline"}
                      onClick={() => setSelectedSource(wallet.source)}
                    >
                      {wallet.label}
                    </Button>
                  ))}
                </Div>
                <RecordTable
                  label={t("get.movementsSection")}
                  columns={[
                    { id: "month", label: t("fields.month") },
                    {
                      id: "opening",
                      label: t("fields.opening"),
                      numeric: true,
                    },
                    {
                      id: "receipts",
                      label: t("fields.receipts"),
                      numeric: true,
                    },
                    { id: "issues", label: t("fields.issues"), numeric: true },
                    {
                      id: "adjustments",
                      label: t("fields.adjustments"),
                      numeric: true,
                    },
                    {
                      id: "closing",
                      label: t("fields.closing"),
                      numeric: true,
                    },
                    {
                      id: "closingValue",
                      label: t("fields.closingValue"),
                      numeric: true,
                    },
                    { id: "basis", label: t("fields.basis") },
                  ]}
                  rows={months.map((month) => {
                    const basisCell = (
                      <StatusPill
                        status={month.basis}
                        variant={
                          month.basis === "measured" ? "success" : "muted"
                        }
                        label={t(`basis.${month.basis}`)}
                      />
                    );
                    return {
                      id: `${month.source}:${month.month}`,
                      cells: {
                        month: monthLabel.format(
                          new Date(`${month.month}-01T00:00:00Z`),
                        ),
                        opening: units(month.opening, month.unit),
                        receipts: units(month.receipts, month.unit),
                        issues: units(month.issues, month.unit),
                        adjustments:
                          month.adjustments === 0
                            ? "-"
                            : units(month.adjustments, month.unit),
                        closing: units(month.closing, month.unit),
                        closingValue: amount(month.closingValue),
                        basis: basisCell,
                      },
                    };
                  })}
                  compact={
                    <Div className="flex flex-col gap-2">
                      {months.map((month) => (
                        <ListItem
                          key={`${month.source}:${month.month}`}
                          title={monthLabel.format(
                            new Date(`${month.month}-01T00:00:00Z`),
                          )}
                          subtitle={`+${units(month.receipts, month.unit)} / ${units(month.issues, month.unit)} · ${t(`basis.${month.basis}`)}`}
                          meta={units(month.closing, month.unit)}
                        />
                      ))}
                    </Div>
                  }
                />
              </Div>
            </SectionGroup>
          )}

          <SectionGroup
            title={t("get.productsSection")}
            subtitle={t("get.productsHint")}
          >
            {scoped.products.length === 0 ? (
              <EmptyBlock size="compact" title={t("get.productsEmpty")} />
            ) : (
              <RecordTable
                label={t("get.productsSection")}
                columns={[
                  { id: "product", label: t("fields.product") },
                  { id: "sku", label: t("fields.sku") },
                  { id: "interval", label: t("fields.interval") },
                  { id: "prices", label: t("fields.prices") },
                  {
                    id: "unitsSold",
                    label: t("fields.unitsSold"),
                    numeric: true,
                  },
                  { id: "revenue", label: t("fields.revenue"), numeric: true },
                  { id: "lastSold", label: t("fields.lastSold") },
                ]}
                rows={scoped.products.map((product) => {
                  const productCell = (
                    <Div className="flex items-center gap-2">
                      <Span className="font-medium">{product.name}</Span>
                      {!product.isActive && (
                        <StatusPill
                          status="retired"
                          variant="muted"
                          label={t("get.retired")}
                        />
                      )}
                    </Div>
                  );
                  const skuCell = (
                    <Span className="font-mono text-xs">
                      {product.sku ?? "-"}
                    </Span>
                  );
                  return {
                    id: product.productId,
                    cells: {
                      product: productCell,
                      sku: skuCell,
                      interval:
                        product.billingInterval === "MONTHLY"
                          ? t("interval.MONTHLY")
                          : product.billingInterval === "YEARLY"
                            ? t("interval.YEARLY")
                            : t("interval.oneTime"),
                      prices: product.prices
                        .map((p) => formatMoney(p.amount, p.currency, locale))
                        .join(" · "),
                      unitsSold: quantity.format(product.unitsSold),
                      revenue:
                        product.revenue.length === 0
                          ? "-"
                          : product.revenue
                              .map((r) =>
                                formatMoney(r.amount, r.currency, locale),
                              )
                              .join(" · "),
                      lastSold: product.lastSoldOn
                        ? formatDocDate(product.lastSoldOn, locale)
                        : "-",
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {scoped.products.map((product) => (
                      <ListItem
                        key={product.productId}
                        title={product.name}
                        subtitle={product.prices
                          .map((p) => formatMoney(p.amount, p.currency, locale))
                          .join(" · ")}
                        meta={quantity.format(product.unitsSold)}
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>
        </Div>
      ) : null}
    </WidgetShell>
  );
}
