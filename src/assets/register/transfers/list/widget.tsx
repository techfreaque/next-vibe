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

function change(from: string | null, to: string | null): string {
  return from === to ? (to ?? "-") : `${from ?? "-"} → ${to ?? "-"}`;
}

const MOVES = [
  ["toLocation", "fromLocation"],
  ["toResponsible", "fromResponsible"],
  ["toDepartment", "fromDepartment"],
] as const;

export function AssetTransfersControls({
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
        label: t("transfers.list.newTransfer"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: {
                companyId: form.getValues("companyId"),
                assetId: form.getValues("assetId"),
              },
            }),
          );
        },
      }}
      renderCell={(column, value, row) => {
        const key = MOVES.find(([to]) => to === column)?.[1];
        if (!key) {
          return undefined;
        }
        const from = row[key];
        return change(
          typeof from === "string" ? from : null,
          typeof value === "string" ? value : null,
        );
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The moves in a chat; the app shows the shared list. */
export function AssetTransfersWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.transfers ?? [];
  return (
    <CollectionResult
      title={t("transfers.list.title")}
      description={t("transfers.list.description")}
      empty={t("transfers.list.empty")}
      emptyHint={t("transfers.list.emptyMessage")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.assetName,
        facts: [
          row.inventoryNumber,
          formatDocDate(row.transferDate, locale),
          change(row.fromLocation, row.toLocation),
          change(row.fromResponsible, row.toResponsible),
          t(row.source),
        ],
      }))}
    />
  );
}
