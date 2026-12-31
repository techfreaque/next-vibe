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

export function WithholdingControls({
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
      allowed={data?.canWrite}
      main={{
        label: t("withholdingList.add"),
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

/** The entries in a chat; the app shows the shared list. */
export function WithholdingListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.records ?? [];
  return (
    <CollectionResult
      title={t("withholdingList.titleShort")}
      description={t("withholdingList.description")}
      empty={t("withholdingList.empty")}
      emptyHint={t("withholdingList.emptyHint")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.payeeName,
        facts: [
          formatDocDate(row.paymentDate, locale),
          t(row.direction),
          t(row.status),
        ],
        meta: formatMoney(row.withheldAmount, row.currency, locale),
      }))}
    />
  );
}
