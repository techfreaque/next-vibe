"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { cellButton, cellPill } from "../widget-parts";
import type definition from "./definition";

export function IntercompanyTransactionsWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const companyId = form?.watch("companyId");

  const openPost = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../post/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };
  const openReverse = (transactionId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../reverse/definition");
      push(def.default.POST, { data: { transactionId } });
    })();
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
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openPost}>
            {t("post.titleShort")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <RecordTable
            label={t("list.transactions")}
            empty={{ title: t("list.empty"), message: t("list.emptyHint") }}
            compact={
              <DetailGrid columns={1}>
                {data.transactions.map((row) => (
                  <DetailField
                    key={row.id}
                    label={`${row.date} · ${row.partnerName}`}
                    value={`${t(`list.direction.${row.direction}`)} ${formatMoney(row.amount, row.currency, intlLocale)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "date", label: t("fields.date") },
              { id: "partner", label: t("fields.partnerCompanyId") },
              { id: "direction", label: t("list.directionLabel") },
              { id: "description", label: t("fields.description") },
              { id: "amount", label: t("fields.amount"), numeric: true },
              { id: "entry", label: t("list.entry") },
              { id: "action", label: "" },
            ]}
            rows={data.transactions.map((row) => ({
              id: row.id,
              cells: {
                date: row.date,
                partner: row.partnerName,
                direction: t(`list.direction.${row.direction}`),
                description: row.description,
                amount: formatMoney(row.amount, row.currency, intlLocale),
                entry: row.entryNumber ?? "-",
                action: row.reversed
                  ? cellPill("reversed", t("list.reversed"), "muted")
                  : data.canManage
                    ? cellButton(t("reverse.titleShort"), () =>
                        openReverse(row.id),
                      )
                    : null,
              },
            }))}
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("list.titleShort")} columns={1}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
