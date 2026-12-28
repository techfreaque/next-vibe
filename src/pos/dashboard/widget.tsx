"use client";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Monitor } from "next-vibe/ui/components/icons/Monitor";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { formatPosSettlement } from "../order/format-settlement";
import { posTerminalNameMap } from "../terminal/list/widget";
import type definition from "./definition";
import type { PosDashboardGetResponseOutput } from "./definition";

type TerminalRow = NonNullable<
  PosDashboardGetResponseOutput["terminals"]
>[number];

export function PosDashboardWidget(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _props: {
    field: (typeof definition.GET)["fields"];
  },
): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const navigation = useWidgetNavigation();
  const companyId = useWidgetForm<typeof definition.GET>()?.watch("companyId");
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const canAct = isInteractive && !responseOnly;
  const numbers = new Intl.NumberFormat(intlLocale);
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const terminals = data?.terminals ?? [];

  const reviewShift = (sessionId: string): void => {
    void import("../session/[sessionId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { sessionId } }),
    );
  };

  const openRegister = (sessionId: string): void => {
    void import("../session/[sessionId]/register/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { sessionId } }),
    );
  };

  const openTill = (terminal: TerminalRow): void => {
    posTerminalNameMap.set(terminal.id, terminal.name);
    void Promise.all([
      import("../session/open/definition"),
      import("../session/[sessionId]/register/definition"),
    ]).then(([openDef, registerDef]) =>
      navigation.push(openDef.default.POST, {
        data: { details: { terminalId: terminal.id, openingFloat: 0 } },
        replaceOnSuccess: {
          endpoint: registerDef.default.GET,
          getUrlPathParams: (result) => ({ sessionId: result.result.id }),
        },
      }),
    );
  };

  const closeTill = (sessionId: string): void => {
    void import("../session/close/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: { details: { sessionId, closingFloat: 0 } },
      }),
    );
  };

  const openSalesHistory = (completedOn?: string): void => {
    void import("../order/list/definition").then((def) =>
      navigation.push(def.default.GET, { data: { companyId, completedOn } }),
    );
  };

  const createTill = (): void => {
    void import("../terminal/create/definition").then((def) =>
      navigation.push(def.default.POST, {}),
    );
  };

  const manageTills = (): void => {
    void import("../terminal/list/definition").then((def) =>
      navigation.push(def.default.GET, { data: { companyId } }),
    );
  };

  const header = (
    <WidgetHeader
      title={t("dashboard.get.widget.title")}
      subtitle={t("dashboard.get.widget.subtitle")}
      size="page"
      actions={
        canAct &&
        terminals.length > 0 && (
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => openSalesHistory()}
            >
              {t("dashboard.get.widget.salesHistory")}
            </Button>
            <Button type="button" variant="outline" onClick={createTill}>
              <Plus className="mr-1.5 h-4 w-4" />
              {t("dashboard.get.widget.newTill")}
            </Button>
          </Div>
        )
      }
    />
  );

  if (response?.success === false) {
    return (
      <WidgetShell layout="page">
        {header}
        <EmptyBlock
          title={t("dashboard.get.errors.server.description")}
          message={response.message}
          action={
            canAct && read
              ? {
                  label: t("dashboard.get.widget.refresh"),
                  onClick: () => {
                    void read.refetch();
                  },
                }
              : undefined
          }
        />
      </WidgetShell>
    );
  }

  if (!data) {
    return (
      <WidgetShell layout="page">
        {header}
        <LoadingBlock />
      </WidgetShell>
    );
  }

  if (terminals.length === 0) {
    return (
      <WidgetShell layout="page">
        {header}
        <EmptyBlock
          size="page"
          icon={<Monitor className="h-6 w-6" />}
          title={t("dashboard.get.widget.emptyTitle")}
          message={t("dashboard.get.widget.emptyMessage")}
          action={
            canAct
              ? {
                  label: t("dashboard.get.widget.createTill"),
                  onClick: createTill,
                }
              : undefined
          }
        />
      </WidgetShell>
    );
  }
  const orders = data.todayOrderCount ?? 0;
  const sales =
    data.salesByCurrency ??
    (orders > 0
      ? [{ currency: data.currency, amount: data.todaySalesTotal }]
      : []);
  const refundCount = data.refundsToday?.count ?? 0;
  const refunds =
    data.refundsByCurrency ??
    (refundCount > 0 && data.refundsToday.amount > 0
      ? [{ currency: data.currency, amount: data.refundsToday.amount }]
      : []);
  const net = [...new Set([...sales, ...refunds].map((row) => row.currency))]
    .toSorted()
    .map((currency) => {
      const gross = sales.find((row) => row.currency === currency)?.amount ?? 0;
      const refunded =
        refunds.find((row) => row.currency === currency)?.amount ?? 0;
      return {
        currency,
        amount:
          (Math.round(gross * 10_000) - Math.round(refunded * 10_000)) / 10_000,
      };
    });
  const amounts = (rows: typeof sales): string =>
    rows.length > 0
      ? rows
          .map(({ amount, currency }) =>
            formatPosSettlement(amount, currency, intlLocale),
          )
          .join(" · ")
      : formatPosSettlement(0, data.currency, intlLocale);

  return (
    <WidgetShell layout="page">
      {header}

      {data.salesDay && (
        <Div className="flex flex-wrap items-center justify-between gap-2">
          <Span className="text-sm text-muted-foreground">
            {t("dashboard.get.widget.salesDay", {
              date: formatDocDate(data.salesDay, locale),
            })}
          </Span>
          {canAct && orders > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openSalesHistory(data.salesDay)}
            >
              {t("dashboard.get.widget.viewDaySales")}
            </Button>
          )}
        </Div>
      )}
      <MetricGrid columns={4}>
        <MetricCard
          label={t("dashboard.get.widget.kpiSalesToday")}
          value={amounts(sales)}
          description={t("dashboard.get.widget.kpiSalesCount", {
            count: numbers.format(orders),
          })}
        />
        <MetricCard
          label={t("dashboard.get.widget.kpiOpenTills")}
          value={data.openSessionsCount ?? 0}
          description={t("dashboard.get.widget.kpiTillsTotal", {
            active: numbers.format(data.terminalsActive ?? 0),
            total: numbers.format(data.terminalsTotal ?? 0),
          })}
        />
        <MetricCard
          label={t("dashboard.get.widget.kpiNet")}
          value={
            data.refundsByCurrency === undefined && refundCount > 0
              ? t("dashboard.get.widget.netUnavailable")
              : amounts(net)
          }
          description={t("dashboard.get.widget.kpiNetHint")}
        />
        <MetricCard
          label={t("dashboard.get.widget.kpiRefunds")}
          value={amounts(refunds)}
          description={t("dashboard.get.widget.kpiRefundsCount", {
            count: numbers.format(refundCount),
          })}
        />
      </MetricGrid>

      <Div className="flex items-center justify-between gap-3">
        <Span className="text-base font-semibold">
          {t("dashboard.get.widget.tillsTitle")}
        </Span>
        {canAct ? (
          <Button type="button" variant="ghost" size="sm" onClick={manageTills}>
            {t("dashboard.get.widget.manageTills")}
          </Button>
        ) : null}
      </Div>

      <Div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {terminals.map((terminal) => (
          <TillCard
            key={terminal.id}
            terminal={terminal}
            canAct={canAct}
            onReviewShift={reviewShift}
            onOpenRegister={openRegister}
            onOpenTill={openTill}
            onCloseTill={closeTill}
          />
        ))}
      </Div>
    </WidgetShell>
  );
}

function TillCard({
  terminal,
  canAct,
  onReviewShift,
  onOpenRegister,
  onOpenTill,
  onCloseTill,
}: {
  terminal: TerminalRow;
  canAct: boolean;
  onReviewShift: (sessionId: string) => void;
  onOpenRegister: (sessionId: string) => void;
  onOpenTill: (terminal: TerminalRow) => void;
  onCloseTill: (sessionId: string) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const sessionId = terminal.hasOpenSession ? terminal.openSessionId : null;

  return (
    <Div
      className={`flex flex-col gap-4 rounded-xl border bg-card p-4 ${terminal.isActive ? "" : "opacity-70"}`}
    >
      <Div className="flex items-start gap-3">
        <Div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Monitor className="h-5 w-5 text-muted-foreground" />
        </Div>
        <Div className="min-w-0 flex-1">
          <Span className="block truncate text-base font-semibold">
            {terminal.name}
          </Span>
          <Span className="block truncate text-sm text-muted-foreground">
            {[terminal.companyName, terminal.location, terminal.currency]
              .filter(Boolean)
              .join(" · ")}
          </Span>
        </Div>
        <StatusPill
          status={sessionId ? "open" : terminal.isActive ? "ready" : "inactive"}
          variant={sessionId ? "success" : terminal.isActive ? "info" : "muted"}
          label={
            sessionId
              ? t("dashboard.get.widget.tillSelling")
              : terminal.isActive
                ? t("dashboard.get.widget.tillReady")
                : t("dashboard.get.widget.tillInactive")
          }
        />
      </Div>
      {canAct &&
        (sessionId ? (
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="lg"
              className="flex-1 px-4"
              onClick={() => onOpenRegister(sessionId)}
            >
              {t("dashboard.get.widget.openRegister")}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="px-4"
              onClick={() => onReviewShift(sessionId)}
            >
              {t("dashboard.get.widget.viewSession")}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="px-4"
              onClick={() => onCloseTill(sessionId)}
            >
              {t("dashboard.get.widget.closeTill")}
            </Button>
          </Div>
        ) : (
          <Button
            type="button"
            size="lg"
            variant="outline"
            disabled={!terminal.isActive}
            onClick={() => onOpenTill(terminal)}
          >
            {t("dashboard.get.widget.openTill")}
          </Button>
        ))}
    </Div>
  );
}
