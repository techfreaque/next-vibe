"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX, ReactNode } from "react";

import { formatMoneyTotals } from "../spend-display";
import type { VendorListGetResponseOutput } from "./definition";
import definition from "./definition";

type Vendor = NonNullable<VendorListGetResponseOutput["vendors"]>[number];

function VendorState({ active }: { active: boolean }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={active ? "active" : "inactive"}
      variant={active ? "success" : "muted"}
      label={t(
        active
          ? "vendorList.get.widget.active"
          : "vendorList.get.widget.inactive",
      )}
    />
  );
}

export function VendorListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const rows = new Map((data?.vendors ?? []).map((row) => [row.id, row]));
  const create = (): void => {
    void Promise.all([
      import("../create/definition"),
      import("../[vendorId]/get/definition"),
    ]).then(([{ default: write }, { default: record }]) =>
      push(write.POST, {
        data: { companyId: form.getValues("companyId") },
        replaceOnSuccess: {
          endpoint: record.GET,
          getUrlPathParams: (saved) => ({ vendorId: saved.id }),
        },
      }),
    );
  };
  return (
    <CollectionButtons
      allowed={Boolean(data)}
      main={{ label: t("vendorList.get.widget.createVendor"), onClick: create }}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (!row) {
          return undefined;
        }
        if (column === "isActive") {
          return <VendorState active={row.isActive} />;
        }
        const totals = row.paidFromBank?.length
          ? row.paidFromBank
          : row.billTotals;
        // Several currencies are never added up.
        return column === "paid" && totals && totals.length > 1
          ? formatMoneyTotals(totals, locale)
          : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The suppliers in a chat and in a picker; the app shows the shared list. */
export function VendorListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const vendors: Vendor[] = data?.vendors ?? [];
  const state = (row: Vendor): JSX.Element => (
    <VendorState active={row.isActive} />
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
        title={t("vendorList.get.title")}
        description={t("vendorList.get.widget.subtitle")}
        empty={t("vendorList.get.widget.empty")}
        emptyHint={t("vendorList.get.widget.emptyHint")}
        rows={vendors
          .filter(({ isActive }) => isActive || !onPick)
          .map((row) => ({
            id: row.id,
            title: row.name,
            facts: [
              row.code,
              row.vatNumber
                ? `${t("vendorList.get.widget.vatLabel")} ${row.vatNumber}`
                : null,
              row.email,
            ],
            meta:
              formatMoneyTotals(row.paidFromBank, locale) ??
              formatMoneyTotals(row.billTotals, locale) ??
              undefined,
            badges: state(row),
            onClick:
              interactive && onPick
                ? (): void => onPick({ id: row.id, name: row.name })
                : undefined,
          }))}
      />
    </>
  );
}
