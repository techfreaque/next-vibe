"use client";

import { Div } from "next-vibe/ui/components/div";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX, ReactNode } from "react";

import type { InventoryWarehouseListGetResponseOutput } from "./definition";
import definition from "./definition";

type Warehouse = NonNullable<
  InventoryWarehouseListGetResponseOutput["warehouses"]
>[number];

function WarehouseMarks({ warehouse }: { warehouse: Warehouse }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <Div className="flex flex-wrap items-center gap-1.5">
      <StatusPill
        status={warehouse.isActive ? "active" : "inactive"}
        variant={warehouse.isActive ? "success" : "muted"}
        label={t(
          warehouse.isActive
            ? "warehouseList.get.widget.active"
            : "warehouseList.get.widget.inactive",
        )}
      />
      {warehouse.isDefault && (
        <StatusPill
          status="default"
          variant="info"
          label={t("warehouseList.get.widget.default")}
        />
      )}
    </Div>
  );
}

export function WarehouseListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const rows = new Map((data?.warehouses ?? []).map((row) => [row.id, row]));
  const create = (): void => {
    void Promise.all([
      import("../create/definition"),
      import("../[warehouseId]/get/definition"),
    ]).then(([{ default: write }, { default: record }]) =>
      push(write.POST, {
        data: { companyId: form.getValues("companyId") },
        replaceOnSuccess: {
          endpoint: record.GET,
          getUrlPathParams: (saved: { result: { id: string } }) => ({
            warehouseId: saved.result.id,
          }),
        },
      }),
    );
  };
  return (
    <CollectionButtons
      allowed={Boolean(data)}
      main={{
        label: t("warehouseList.get.widget.createWarehouse"),
        onClick: create,
      }}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        return row && column === "isActive" ? (
          <WarehouseMarks warehouse={row} />
        ) : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The warehouses in a chat and in a picker; the app shows the shared list. */
export function InventoryWarehouseListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<Warehouse>();
  const marks = (row: Warehouse): JSX.Element => (
    <WarehouseMarks warehouse={row} />
  );
  return (
    <>
      {interactive && onPick && (
        <TextFieldWidget
          fieldName="search"
          field={definition.GET.fields.children.search}
        />
      )}
      <CollectionResult
        title={t("warehouseList.get.title")}
        description={t("warehouseList.get.widget.subtitle")}
        empty={t("warehouseList.get.widget.empty")}
        emptyHint={t("warehouseList.get.widget.emptyHint")}
        rows={(data?.warehouses ?? []).map((row) => ({
          id: row.id,
          title: row.name,
          facts: [row.code, row.address],
          badges: marks(row),
          onClick: interactive && onPick ? (): void => onPick(row) : undefined,
        }))}
      />
    </>
  );
}
