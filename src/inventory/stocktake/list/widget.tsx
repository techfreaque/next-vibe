"use client";

import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definitions from "./definition";

export function InventoryStocktakeControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={{
        label: t("list.createAction"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: {
                companyId: form.getValues("companyId"),
                warehouseId: form.getValues("warehouseId"),
              },
            }),
          );
        },
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The stock counts in a chat; the app shows the shared list. */
export function InventoryStocktakeListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const sessions = useWidgetValue<typeof definitions.GET>()?.sessions ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={sessions.map((session) => ({
        id: session.id,
        title: `${session.sessionNumber} · ${session.warehouseName}`,
        facts: [
          formatDocDate(session.asOfDate, locale),
          t(`status.${session.status}`),
          `${t("fields.lineCount")} ${session.lineCount}`,
        ],
        meta: formatMoney(session.netVarianceValue, session.currency, locale),
      }))}
    />
  );
}
