"use client";

import {
  countryName,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import { dayRange, money, wallClock } from "../../shared/format";
import type definition from "./definition";

/** New trip and the way to the logbook beside the shared list. */
export function TravelOrdersListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const companyId = useWidgetForm<typeof definition.GET>().watch("companyId");
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const openLogbook = (): void => {
    void import("../../logbook/list/definition").then((def) =>
      push(def.default.GET, { data: { companyId } }),
    );
  };
  const create = (
    <Button
      type="button"
      size="sm"
      onClick={() => {
        void Promise.all([
          import("../create/definition"),
          import("../[orderId]/get/definition"),
        ]).then(([{ default: action }, { default: record }]) =>
          push(action.POST, {
            data: { companyId },
            replaceOnSuccess: {
              endpoint: record.GET,
              getUrlPathParams: ({ order }) => ({ orderId: order.id }),
            },
          }),
        );
      }}
    >
      {t("create.titleShort")}
    </Button>
  );
  return (
    <CollectionSlots
      buttons={
        <Div className="flex flex-wrap gap-2">
          {create}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openLogbook}
          >
            {t("logbook.titleShort")}
          </Button>
        </Div>
      }
      emptyAction={create}
      wrapPresetTabs
      compactRowDetail
      rowDetail={({ departAt, returnAt }) =>
        typeof departAt === "string" && typeof returnAt === "string"
          ? dayRange(departAt, returnAt, locale)
          : undefined
      }
      renderCell={(column, value) =>
        column === "purpose" && typeof value === "string" ? (
          <Span data-wrap="" className="line-clamp-2">
            {value}
          </Span>
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

/** The trips as a result in a chat; the app shows the shared list. */
export function TravelOrdersListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const orders = useWidgetValue<typeof definition.GET>()?.orders ?? [];
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
      />
      {orders.length === 0 ? (
        <EmptyBlock title={t("list.empty")} message={t("create.description")} />
      ) : (
        <Div className="flex flex-col gap-2">
          {orders.map((order) => (
            <ListItem
              key={order.id}
              title={`${order.destination}, ${countryName(order.destinationCountry, locale)}`}
              subtitle={[
                order.orderNumber,
                order.employeeName,
                wallClock(order.departAt, locale),
                t(order.status),
              ].join(" · ")}
              meta={money(
                order.perDiemCents + order.mileageCents,
                order.currency,
                toIntlLocale(locale),
              )}
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}
