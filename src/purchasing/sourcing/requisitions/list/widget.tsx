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

import type definition from "./definition";

export function RequisitionsControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canBuy}
      main={{
        label: t("requisitions.list.new"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The purchase requests in a chat; the app shows the shared list. */
export function RequisitionsWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.requisitions ?? [];
  return (
    <CollectionResult
      title={t("requisitions.list.title")}
      description={t("requisitions.list.description")}
      empty={t("requisitions.list.empty")}
      emptyHint={t("requisitions.list.emptyMessage")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.title,
        facts: [
          row.requisitionNumber,
          t(row.status),
          row.requestedBy,
          row.neededBy && formatDocDate(row.neededBy, locale),
        ],
        meta: formatMoney(row.estimatedTotal, row.currency, locale),
      }))}
    />
  );
}
