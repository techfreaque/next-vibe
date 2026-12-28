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
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX, ReactNode } from "react";

import {
  cellButton,
  cellPill,
  expiryVariant,
  statusVariant,
} from "../shared/widget-parts";
import type definition from "./definition";

function ContractsActions({
  onlyCreate = false,
}: {
  onlyCreate?: boolean;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const companyId = form.watch("companyId");
  const kind = form.watch("kind");

  return (
    <Div className="flex flex-wrap gap-2">
      {data?.canManage && (
        <Button
          size="sm"
          type="button"
          onClick={() => {
            void import("../create/definition").then(({ default: endpoint }) =>
              push(endpoint.POST, { data: { companyId, kind } }),
            );
          }}
        >
          {t("list.new")}
        </Button>
      )}
      {companyId && !onlyCreate && (
        <>
          <Button
            size="sm"
            type="button"
            variant="outline"
            onClick={() => {
              void import("../profitability/definition").then(
                ({ default: endpoint }) =>
                  push(endpoint.GET, { data: { companyId, kind } }),
              );
            }}
          >
            {t("profitability.titleShort")}
          </Button>
          <Button
            size="sm"
            type="button"
            variant="outline"
            onClick={() => {
              void import("../price-check/definition").then(
                ({ default: endpoint }) =>
                  push(endpoint.GET, { data: { companyId, kind } }),
              );
            }}
          >
            {t("priceCheck.titleShort")}
          </Button>
        </>
      )}
    </Div>
  );
}

export function ContractsCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionSlots
      buttons={<ContractsActions />}
      emptyAction={data?.canManage ? <ContractsActions onlyCreate /> : null}
    >
      {children}
    </CollectionSlots>
  );
}

export function ContractsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const rows = data?.contracts ?? [];

  const openOne = (contractId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[contractId]/definition");
      push(def.default.GET, { urlPathParams: { contractId } });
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
      secondaryActions={<ContractsActions />}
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
        <TextFieldWidget fieldName="search" field={c.search} />
        <SelectFieldWidget fieldName="kind" field={c.kind} />
        <SelectFieldWidget fieldName="status" field={c.status} />
        <BooleanFieldWidget fieldName="needsAction" field={c.needsAction} />
      </AdminFormSection>
    </AdminForm>
  );
}
