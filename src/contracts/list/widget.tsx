"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  cellButton,
  cellPill,
  expiryVariant,
  statusVariant,
} from "../widget-parts";
import type definition from "./definition";

export function ContractsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const kind = form?.watch("kind");
  const rows = data?.contracts ?? [];

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, { data: { companyId, kind } });
    })();
  };
  const openOne = (contractId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[contractId]/definition");
      push(def.default.GET, { urlPathParams: { contractId } });
    })();
  };
  const openReport = (target: "profitability" | "prices"): void => {
    void (async (): Promise<void> => {
      if (target === "profitability") {
        const def = await import("../profitability/definition");
        push(def.default.GET, { data: { companyId, kind } });
        return;
      }
      const def = await import("../price-check/definition");
      push(def.default.GET, { data: { companyId, kind } });
    })();
  };
  const deadline = (row: (typeof rows)[number]): string => {
    if (!row.noticeDeadline) {
      return "-";
    }
    return row.daysToNotice === null
      ? row.noticeDeadline
      : `${row.noticeDeadline} (${t("list.daysLeft", { days: row.daysToNotice })})`;
  };

  return (
    <AdminForm
      width="wide"
      title={t("list.title")}
      description={t("list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "list.show" }}
        />
      }
      secondaryActions={
        <Div className="flex flex-wrap gap-2">
          {data?.canManage ? (
            <Button size="sm" onClick={openCreate}>
              {t("list.new")}
            </Button>
          ) : null}
          {companyId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openReport("profitability")}
            >
              {t("profitability.titleShort")}
            </Button>
          ) : null}
          {companyId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openReport("prices")}
            >
              {t("priceCheck.titleShort")}
            </Button>
          ) : null}
        </Div>
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={2}>
              <DetailField
                label={t("list.active")}
                value={String(data.active)}
              />
              <DetailField
                label={t("list.actNow")}
                value={String(data.actNow)}
              />
            </DetailGrid>
            <RecordTable
              label={t("fields.contracts")}
              empty={{
                title: t("list.empty"),
                message: t("list.emptyMessage"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {rows.map((row) => (
                    <DetailField
                      key={row.id}
                      label={`${row.contractNumber} · ${row.title}`}
                      value={`${row.partnerName} · ${t(row.status)} · ${t(row.expiry)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "number", label: t("fields.contractNumber") },
                { id: "title", label: t("fields.title") },
                { id: "partner", label: t("fields.partner") },
                { id: "kind", label: t("fields.kind") },
                { id: "end", label: t("fields.endDate") },
                { id: "notice", label: t("fields.noticeDeadline") },
                { id: "expiry", label: t("fields.expiry") },
                { id: "value", label: t("fields.totalValue"), numeric: true },
                { id: "status", label: t("fields.status") },
                { id: "action", label: "" },
              ]}
              rows={rows.map((row) => ({
                id: row.id,
                onOpen: (): void => openOne(row.id),
                cells: {
                  number: row.contractNumber,
                  title: row.title,
                  partner: row.partnerName,
                  kind: t(row.kind),
                  end: row.endDate ?? t("list.openEnded"),
                  notice: deadline(row),
                  expiry: cellPill(
                    row.expiry,
                    t(row.expiry),
                    expiryVariant(row.expiry),
                  ),
                  value: row.totalValue
                    ? formatMoney(row.totalValue, row.currency, intlLocale)
                    : "-",
                  status: cellPill(
                    row.status,
                    t(row.status),
                    statusVariant(row.status),
                  ),
                  action: cellButton(t("list.open"), (): void =>
                    openOne(row.id),
                  ),
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="kind" field={c.kind} />
        <SelectFieldWidget fieldName="status" field={c.status} />
        <BooleanFieldWidget fieldName="needsAction" field={c.needsAction} />
      </AdminFormSection>
    </AdminForm>
  );
}
