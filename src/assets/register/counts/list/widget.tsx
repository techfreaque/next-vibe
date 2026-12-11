"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AssetCountStatus } from "../../enum";
import { cellButton, cellPill } from "../../widget-parts";
import type definition from "./definition";

export function AssetCountsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const counts = data?.counts ?? [];

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };
  const openCount = (countId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[countId]/definition");
      push(def.default.GET, { urlPathParams: { countId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("counts.list.title")}
      description={t("counts.list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "counts.list.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openCreate}>
            {t("counts.list.newCount")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <RecordTable
            label={t("fields.counts")}
            empty={{
              title: t("counts.list.empty"),
              message: t("counts.list.emptyMessage"),
            }}
            compact={
              <DetailGrid columns={1}>
                {counts.map((count) => (
                  <DetailField
                    key={count.id}
                    label={`${count.countNumber} · ${count.countDate}`}
                    value={`${t(count.status)} · ${t("fields.pending")}: ${count.tallies.pending} · ${t("fields.missing")}: ${count.tallies.missing}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "number", label: t("fields.countNumber") },
              { id: "date", label: t("fields.countDate") },
              { id: "scope", label: t("fields.location") },
              { id: "status", label: t("fields.status") },
              { id: "expected", label: t("fields.expected"), numeric: true },
              { id: "pending", label: t("fields.pending"), numeric: true },
              { id: "missing", label: t("fields.missing"), numeric: true },
              { id: "moved", label: t("fields.moved"), numeric: true },
              { id: "action", label: "" },
            ]}
            rows={counts.map((count) => ({
              id: count.id,
              onOpen: (): void => openCount(count.id),
              cells: {
                number: count.countNumber,
                date: count.countDate,
                scope:
                  [count.scopeLocation, count.scopeDepartment]
                    .filter((part) => part !== null)
                    .join(" · ") || "-",
                status: cellPill(
                  count.status,
                  t(count.status),
                  count.status === AssetCountStatus.APPROVED
                    ? "success"
                    : "info",
                ),
                expected: String(count.tallies.expected),
                pending: String(count.tallies.pending),
                missing: String(count.tallies.missing),
                moved: String(count.tallies.moved),
                action: cellButton(t("counts.list.open"), (): void =>
                  openCount(count.id),
                ),
              },
            }))}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("counts.list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      </AdminFormSection>
    </AdminForm>
  );
}
