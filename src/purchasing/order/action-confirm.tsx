"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  ResultBanner,
  type ResultBannerVariant,
} from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { type ComponentType, type JSX, type ReactNode, useMemo } from "react";
import { z } from "zod";

import type { PurchaseOrderStatusValue } from "../enum";
import { scopedTranslation } from "../i18n";
import getDefinition, {
  type OrderGetResponseOutput,
} from "./[poId]/get/definition";
import { purchaseOrderStatus } from "./status";

/**
 * Shared confirmation page for one-step purchase order actions (send,
 * confirm, cancel, convert to bill): names the order, shows its supplier,
 * total and status, explains the consequence and offers the action.
 */
export function PurchaseOrderActionConfirm({
  poId,
  title,
  consequence,
  tone = "info",
  allowedStatuses,
  picker,
  blockedMessage,
  primaryAction,
  done,
  doneTitle,
  doneMessage,
  doneActions,
  Preparation,
}: {
  poId: string;
  title: string;
  consequence: string;
  tone?: ResultBannerVariant;
  /** Statuses in which the action can run; others show `blockedMessage`. */
  allowedStatuses: readonly (typeof PurchaseOrderStatusValue)[];
  picker: ReactNode;
  blockedMessage: string;
  primaryAction: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  doneActions?: ReactNode;
  Preparation?: ComponentType<{
    order: NonNullable<OrderGetResponseOutput["result"]>;
  }>;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const valid = z.uuid().safeParse(poId).success;
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { poId },
        queryOptions: { enabled: valid },
      },
    }),
    [poId, valid],
  );
  const read = useEndpoint(getDefinition, options, logger, user).read;
  const candidate = read?.data?.result;
  const order = candidate?.id === poId ? candidate : undefined;
  const readError = read?.error;

  const backToOrder = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    if (valid) {
      navigation.push(getDefinition.GET, { urlPathParams: { poId } });
      return;
    }
    void import("./list/definition").then(({ default: list }) =>
      navigation.push(list.GET),
    );
  };

  const backButton = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={backToOrder}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t(valid ? "orderAction.backToOrder" : "orderList.get.title")}
    </Button>
  );

  const status = order ? purchaseOrderStatus(order.status, t) : null;
  const allowed = order !== undefined && allowedStatuses.includes(order.status);
  const subtitle = order
    ? [order.poNumber, order.vendorName].filter(Boolean).join(" · ")
    : undefined;

  return (
    <AdminForm
      title={title}
      description={subtitle}
      backButton={backButton}
      secondaryActions={
        done ? (
          doneActions
        ) : allowed ? (
          <Button type="button" variant="outline" onClick={backToOrder}>
            {t("orderAction.keepOrder")}
          </Button>
        ) : undefined
      }
      primaryAction={
        done || (order && !allowed) ? (
          <Button type="button" onClick={backToOrder}>
            {t("orderAction.openOrder")}
          </Button>
        ) : allowed ? (
          primaryAction
        ) : undefined
      }
    >
      {!done && picker}
      {!done && valid && !order && !readError && <LoadingBlock />}
      {order && status ? (
        <Div className="grid gap-4 rounded-xl border bg-card p-4 @md:grid-cols-[minmax(0,1fr)_auto]">
          <Div className="flex min-w-0 flex-col gap-1">
            <Div className="flex flex-wrap items-center gap-2">
              <Span className="text-base font-semibold whitespace-nowrap">
                {order.poNumber}
              </Span>
              <StatusPill
                status={order.status}
                variant={status.variant}
                label={status.label}
              />
            </Div>
            <Span className="text-sm text-muted-foreground break-words">
              {[
                order.vendorName,
                order.expectedDeliveryDate
                  ? `${t("orderAction.expected")} ${formatDocDate(order.expectedDeliveryDate, locale)}`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Span>
          </Div>
          <Div className="flex flex-col @md:items-end">
            <Span className="text-xs text-muted-foreground">
              {t("orderAction.total")}
            </Span>
            <Span className="text-lg font-semibold tabular-nums">
              {formatMoney(order.total, order.currency, locale)}
            </Span>
          </Div>
        </Div>
      ) : null}
      {order && allowed && !done && Preparation && (
        <Preparation order={order} />
      )}
      {done ? (
        <ResultBanner
          variant="success"
          title={doneTitle}
          message={doneMessage}
        />
      ) : readError ? (
        <ResultBanner variant="danger" title={readError.message}>
          <Button
            type="button"
            variant="outline"
            onClick={() => void read?.refetch()}
          >
            {t("orderReceive.post.widget.retry")}
          </Button>
        </ResultBanner>
      ) : order && !allowed ? (
        <ResultBanner
          variant="warning"
          title={t("orderAction.notAvailable")}
          message={blockedMessage}
        />
      ) : allowed ? (
        <ResultBanner variant={tone} title={title} message={consequence} />
      ) : null}
    </AdminForm>
  );
}
