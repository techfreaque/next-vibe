"use client";

import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { HrStatusFilter, HrStatusFilterDB } from "../../../enum";
import { HrFilterChips, HrListShell } from "../../../shared/list-shell";
import type definition from "./definition";
import type { TimeOffTypeListResponseOutput } from "./definition";

type TimeOffType = TimeOffTypeListResponseOutput["types"][number];

export function TimeOffTypeListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const status = form?.watch("status") ?? HrStatusFilter.ACTIVE;
  const choicesOnly = Boolean(onPick && form?.watch("choicesOnly"));
  const companyId = data?.selectedCompanyId ?? undefined;
  const canEdit = Boolean(data?.canWrite) && !onPick;

  const open = (type: TimeOffType): void => {
    if (onPick) {
      onPick({ id: type.id, name: type.name });
      navigation.pop();
      return;
    }
    if (!canEdit) {
      return;
    }
    void import("../[typeId]/update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { typeId: type.id },
      }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };
  const yesNo = (value: boolean): string =>
    value ? t("widget.yes") : t("widget.no");

  const rows = (data?.types ?? []).map((type) => ({
    id: type.id,
    title: type.name,
    subtitle: choicesOnly
      ? null
      : [
          t(type.unit),
          type.isPaid ? t("fields.isPaid.label") : null,
          type.requiresAllocation ? t("fields.requiresAllocation.label") : null,
        ]
          .filter(Boolean)
          .join(" · "),
    muted: !type.isActive,
    onOpen: onPick || canEdit ? (): void => open(type) : undefined,
    cells: {
      name: type.name,
      code: type.code,
      unit: t(type.unit),
      paid: yesNo(type.isPaid),
      approval: yesNo(type.requiresApproval),
      allocation: yesNo(type.requiresAllocation),
    },
  }));

  return (
    <HrListShell
      title={t("typeList.title")}
      subtitle={t("typeList.description")}
      pickerMode={choicesOnly}
      createLabel={canEdit ? t("widget.newType") : undefined}
      onCreate={canEdit ? create : undefined}
      filters={
        choicesOnly ? undefined : (
          <HrFilterChips
            values={HrStatusFilterDB}
            current={status}
            label={(value) => t(value)}
            onSelect={(value) => {
              form?.setValue("page", 1, { shouldDirty: true });
              form?.setValue("status", value, { shouldDirty: true });
            }}
          />
        )
      }
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "name", label: t("fields.name.label") },
        { id: "code", label: t("fields.code.label") },
        { id: "unit", label: t("fields.unit.label") },
        { id: "paid", label: t("fields.isPaid.label") },
        { id: "approval", label: t("fields.requiresApproval.label") },
        { id: "allocation", label: t("fields.requiresAllocation.label") },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyTypes")}
    />
  );
}
