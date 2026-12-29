"use client";

import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definitions from "./definition";
import type { InventoryBinsListResponse } from "./definition";

type BinRow = InventoryBinsListResponse["bins"][number];

export function InventoryBinsControls({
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
              data: { warehouseId: form.getValues("warehouseId") },
            }),
          );
        },
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The bins in a chat and in a picker; the app shows the shared list. */
export function InventoryBinsListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const onPick = usePickerCallback<BinRow>();
  const bins = useWidgetValue<typeof definitions.GET>()?.bins ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.emptyHint")}
      rows={bins.map((bin) => ({
        id: bin.id,
        title: `${bin.code} · ${bin.warehouseName}`,
        facts: [
          bin.zone,
          bin.aisle,
          bin.shelf,
          bin.isActive ? null : t("list.statusInactive"),
        ],
        onClick:
          onPick &&
          ((): void => {
            onPick(bin);
            navigation.pop();
          }),
      }))}
    />
  );
}
