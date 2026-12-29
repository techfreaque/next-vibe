"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Receipt } from "next-vibe/ui/components/icons/Receipt";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useId } from "react";

import { PosOrderStatus, PosOrderStatusDB } from "../../enum";
import { orderTotalsByCurrency } from "../shared/display-totals";
import { formatPosSettlement } from "../shared/format-settlement";
import type definition from "./definition";
import type {
  PosOrderListRequestOutput,
  PosOrderListResponseOutput,
} from "./definition";

type Order = NonNullable<PosOrderListResponseOutput["orders"]>[number];
type OrderStatusFilter =
  | NonNullable<NonNullable<PosOrderListRequestOutput["input"]>["status"]>
  | undefined;

function statusVariant(status: string): StatusPillVariant {
  if (status === PosOrderStatus.COMPLETED) {
    return "success";
  }
  if (status === PosOrderStatus.OPEN) {
    return "info";
  }
  return "muted";
}

const FILTERS: readonly OrderStatusFilter[] = [
  undefined,
  PosOrderStatus.COMPLETED,
  PosOrderStatus.OPEN,
  PosOrderStatus.VOIDED,
];
const SALES_COLUMNS =
  "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)]";

export function PosOrderListWidget(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _props: { field: (typeof definition.GET)["fields"] },
): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const pickerCallback = usePickerCallback<Order>();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const canAct = isInteractive && !responseOnly;
  const isFetching = useWidgetContext().endpointMutations?.read?.isFetching;
  const failed = useWidgetResponse()?.success === false;
  const numbers = new Intl.NumberFormat(intlLocale);

  const sessionId = form?.watch("input.sessionId");
  const status = form?.watch("input.status");
  const page = form?.watch("page") ?? 1;
  const pageSize = form?.watch("pageSize") ?? 20;
  const completedOn = form?.watch("completedOn");
  const receiptNumber = form?.watch("receiptNumber");
  const receiptFieldId = useId();

  const setStatus = (filter: OrderStatusFilter): void => {
    form?.setValue("input.status", filter, { shouldDirty: true });
    form?.setValue("completedOn", undefined, { shouldDirty: true });
    form?.setValue("page", 1, { shouldDirty: true });
  };

  const clearFilters = (): void => {
    form?.setValue("receiptNumber", "", { shouldDirty: true });
    setStatus(undefined);
  };

  const openOrder = (order: Order): void => {
    if (pickerCallback) {
      pickerCallback(order);
      return;
    }
    void import("@/pos/order/[orderId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { orderId: order.id },
      }),
    );
  };

  const openRegister = (): void => {
    if (!sessionId) {
      return;
    }
    void import("../../session/[sessionId]/register/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { sessionId } }),
    );
  };

  const statusLabel = (value: string): string => {
    const key = PosOrderStatusDB.find((entry) => entry === value);
    return key ? t(key) : value;
  };

  const formatDate = (value: Date): string =>
    new Date(value).toLocaleString(intlLocale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const back =
    canAct && navigation.canGoBack ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="-ml-1 gap-1.5"
        onClick={() => navigation.pop()}
      >
        <ChevronLeft className="h-4 w-4" />
        {t("orderList.get.widget.back")}
      </Button>
    ) : undefined;

  const orders = data?.orders ?? [];
  const totals = orderTotalsByCurrency(orders);
  const total = data?.count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        title={t("orderList.get.widget.title")}
        subtitle={t(
          sessionId
            ? "orderList.get.widget.subtitleSession"
            : "orderList.get.widget.subtitleAll",
        )}
        size="page"
        backButton={back}
        actions={
          canAct && sessionId ? (
            <Button type="button" onClick={openRegister}>
              {t("orderList.get.widget.openRegister")}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />

      {canAct && (
        <Div className="flex min-w-0 flex-col gap-3">
          <Div className="flex max-w-md flex-col gap-1">
            <Label htmlFor={receiptFieldId}>
              {t("orderList.get.widget.receiptNumber")}
            </Label>
            <Input
              id={receiptFieldId}
              type="text"
              value={receiptNumber ?? ""}
              placeholder={t("orderList.get.widget.receiptNumberHint")}
              onChange={(event) => {
                form?.setValue("receiptNumber", event.target.value, {
                  shouldDirty: true,
                });
                form?.setValue("page", 1, { shouldDirty: true });
              }}
            />
          </Div>
          {completedOn && (
            <Div className="flex flex-wrap items-center gap-2">
              <Span className="text-sm text-muted-foreground">
                {t("shared.salesOfDay", {
                  date: formatDocDate(completedOn, locale),
                })}
              </Span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setStatus(undefined)}
              >
                {t("orderList.get.widget.allDates")}
              </Button>
            </Div>
          )}
          <Div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <Button
                key={filter ?? "all"}
                type="button"
                size="sm"
                variant={
                  (completedOn ? PosOrderStatus.COMPLETED : status) === filter
                    ? "default"
                    : "outline"
                }
                className="min-h-10"
                aria-pressed={
                  (completedOn ? PosOrderStatus.COMPLETED : status) === filter
                }
                onClick={() => {
                  if (completedOn && filter === PosOrderStatus.COMPLETED) {
                    return;
                  }
                  setStatus(filter);
                }}
              >
                {filter
                  ? statusLabel(filter)
                  : t("orderList.get.widget.filterAll")}
              </Button>
            ))}
          </Div>
        </Div>
      )}

      {failed ? null : !data || isFetching ? (
        <LoadingBlock />
      ) : orders.length === 0 ? (
        <EmptyBlock
          size="page"
          icon={<Receipt className="h-6 w-6" />}
          title={t(
            receiptNumber || status || completedOn
              ? "orderList.get.widget.noMatch"
              : "orderList.get.widget.empty",
          )}
          message={t(
            receiptNumber || status || completedOn
              ? "orderList.get.widget.noMatchHint"
              : "orderList.get.widget.emptyHint",
          )}
          action={
            canAct && (receiptNumber || status || completedOn)
              ? {
                  label: t("orderList.get.widget.clearFilters"),
                  onClick: clearFilters,
                }
              : undefined
          }
        />
      ) : (
        <Div className="overflow-hidden rounded-xl border bg-card">
          <Div
            className={cn(
              SALES_COLUMNS,
              "hidden gap-4 border-b px-4 py-2.5 text-xs font-medium text-muted-foreground @2xl:grid",
            )}
          >
            <Span>{t("orderList.get.widget.colSale")}</Span>
            <Span>{t("orderList.get.response.terminalName")}</Span>
            <Span>{t("orderList.get.widget.colTime")}</Span>
            <Span>{t("orderList.get.widget.colStatus")}</Span>
            <Span className="text-right">
              {t("orderList.get.widget.colTotal")}
            </Span>
          </Div>
          <Div className="flex flex-col divide-y">
            {orders.map((order) => {
              const rowClassName = cn(
                SALES_COLUMNS,
                "flex h-auto w-full flex-col items-stretch gap-1 rounded-none px-4 py-3 text-left whitespace-normal @2xl:grid @2xl:items-center @2xl:gap-4",
                order.status === PosOrderStatus.VOIDED && "opacity-70",
              );
              const row = (
                <>
                  <Span className="flex items-center justify-between gap-3 @2xl:contents">
                    <Span className="flex min-w-0 flex-col gap-0.5">
                      <Span className="text-sm font-semibold [overflow-wrap:anywhere]">
                        {order.products ?? order.orderNumber}
                      </Span>
                      {order.products ? (
                        <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                          {order.orderNumber}
                        </Span>
                      ) : null}
                    </Span>
                    <Span className="text-sm font-semibold tabular-nums @2xl:hidden">
                      {formatPosSettlement(
                        order.total,
                        order.currency,
                        intlLocale,
                      )}
                    </Span>
                  </Span>
                  <Span className="hidden truncate text-sm text-muted-foreground @2xl:block">
                    {order.terminalName ?? ""}
                  </Span>
                  <Span className="flex items-center justify-between gap-3 @2xl:contents">
                    <Span className="text-xs text-muted-foreground tabular-nums @2xl:text-sm">
                      <Span className="@2xl:hidden">
                        {order.terminalName ? `${order.terminalName} · ` : ""}
                      </Span>
                      {formatDate(order.completedAt ?? order.createdAt)}
                    </Span>
                    <Span>
                      <StatusPill
                        status={order.status}
                        variant={statusVariant(order.status)}
                        label={statusLabel(order.status)}
                      />
                    </Span>
                  </Span>
                  <Span className="flex flex-col text-right text-sm font-semibold tabular-nums">
                    <Span className="hidden @2xl:block">
                      {formatPosSettlement(
                        order.total,
                        order.currency,
                        intlLocale,
                      )}
                    </Span>
                    {order.refundedTotal ? (
                      <Span className="text-xs font-normal text-muted-foreground">
                        {t("orderList.get.response.refundedTotal")}{" "}
                        {formatPosSettlement(
                          order.refundedTotal,
                          order.currency,
                          intlLocale,
                        )}
                      </Span>
                    ) : null}
                  </Span>
                </>
              );
              return canAct || pickerCallback ? (
                <Button
                  key={order.id}
                  type="button"
                  variant="ghost"
                  onClick={() => openOrder(order)}
                  className={cn(rowClassName, "hover:bg-muted/40")}
                >
                  {row}
                </Button>
              ) : (
                <Div key={order.id} className={rowClassName}>
                  {row}
                </Div>
              );
            })}
          </Div>
          <Div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-4 py-3 text-sm">
            <Span className="text-muted-foreground">
              {t("orderList.get.widget.count", {
                count: numbers.format(total),
              })}
            </Span>
            <Span className="font-semibold tabular-nums">
              {totals.length > 0 &&
                t("orderList.get.widget.pageTotal", {
                  amount: totals
                    .map((row) =>
                      formatPosSettlement(row.amount, row.currency, intlLocale),
                    )
                    .join(" · "),
                })}
            </Span>
          </Div>
        </Div>
      )}

      {canAct && !isFetching && !failed && lastPage > 1 ? (
        <Div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() =>
              form?.setValue("page", page - 1, { shouldDirty: true })
            }
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Span className="text-sm text-muted-foreground tabular-nums">
            {page} / {lastPage}
          </Span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= lastPage}
            onClick={() =>
              form?.setValue("page", page + 1, { shouldDirty: true })
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </Div>
      ) : null}
    </WidgetShell>
  );
}
