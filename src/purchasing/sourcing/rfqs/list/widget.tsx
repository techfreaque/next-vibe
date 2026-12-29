"use client";

import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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

export function RfqsControls({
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
        label: t("rfqs.list.new"),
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

/** The quote requests in a chat; the app shows the shared list. */
export function RfqsWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.rfqs ?? [];
  return (
    <CollectionResult
      title={t("rfqs.list.title")}
      description={t("rfqs.list.description")}
      empty={t("rfqs.list.empty")}
      emptyHint={t("rfqs.list.emptyMessage")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.title,
        facts: [
          row.rfqNumber,
          t(row.status),
          row.responseDue && formatDocDate(row.responseDue, locale),
          row.awardedVendorName,
        ],
        meta: `${row.quoted} / ${row.invited}`,
      }))}
    />
  );
}
