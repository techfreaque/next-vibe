"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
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
import type { InventoryLotsListResponse } from "./definition";

type LotRow = InventoryLotsListResponse["lots"][number];

export function InventoryLotsControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const { push } = useWidgetNavigation();
  const scope = (): { warehouseId?: string; productId?: string } => ({
    warehouseId: form.getValues("warehouseId"),
    productId: form.getValues("productId"),
  });
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      summary={data?.view && <SenseDashboardWidget inline />}
      main={{
        label: t("list.receiveAction"),
        onClick: () => {
          void import("../receive/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, { data: scope() }),
          );
        },
      }}
      more={[
        {
          label: t("list.consumeAction"),
          onClick: () => {
            void import("../consume-fifo/definition").then(
              ({ default: endpoint }) => push(endpoint.POST, { data: scope() }),
            );
          },
        },
      ]}
    >
      {children}
    </CollectionButtons>
  );
}

/** The batches in a chat and in a picker; the app shows the shared list. */
export function InventoryLotsListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const onPick = usePickerCallback<LotRow>();
  const lots = useWidgetValue<typeof definitions.GET>()?.lots ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.emptyHint")}
      rows={lots.map((lot) => ({
        id: lot.id,
        title: `${lot.lotNumber} · ${lot.productName}`,
        facts: [
          lot.warehouseName,
          lot.binCode,
          `${t("fields.remainingQty")} ${lot.remainingQty}`,
          lot.expiresAt &&
            `${t("fields.expiresAt")} ${formatDocDate(lot.expiresAt, locale)}`,
        ],
        meta: formatMoney(lot.totalValue, lot.currency, locale),
        onClick:
          onPick &&
          ((): void => {
            onPick(lot);
            navigation.pop();
          }),
      }))}
    />
  );
}
