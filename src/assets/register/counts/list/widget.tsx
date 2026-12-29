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

export function AssetCountsControls({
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
      allowed={data?.canManage}
      main={{
        label: t("counts.list.newCount"),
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

/** The asset counts in a chat; the app shows the shared list. */
export function AssetCountsWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.counts ?? [];
  return (
    <CollectionResult
      title={t("counts.list.title")}
      description={t("counts.list.description")}
      empty={t("counts.list.empty")}
      emptyHint={t("counts.list.emptyMessage")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.countNumber,
        facts: [
          formatDocDate(row.countDate, locale),
          t(row.status),
          row.scopeLocation,
          `${t("fields.pending")}: ${row.pending}`,
          `${t("fields.missing")}: ${row.missing}`,
        ],
      }))}
    />
  );
}
