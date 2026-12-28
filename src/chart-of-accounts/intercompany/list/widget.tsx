"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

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
  const locale = useWidgetLocale();
  const activeCompany = useToolCompanyId();
  const companyId = form?.watch("companyId");
  useEffect(() => {
    if (activeCompany && !form?.getValues("companyId")) {
      form?.setValue("companyId", activeCompany);
    }
  }, [activeCompany, form]);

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
    <AdminReport
      title={t("list.title")}
      description={t("list.description")}
      runFor={companyId}
      filters={
        activeCompany ? undefined : (
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
        )
      }
      submit={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "list.show" }}
        />
      }
      actions={
        data?.canManage ? (
          <Button type="button" onClick={openPost}>
            {t("post.titleShort")}
          </Button>
        ) : undefined
      }
    >
      {data ? (
        <RecordTable
          label={t("list.transactions")}
          empty={{ title: t("list.empty"), message: t("list.emptyHint") }}
          compact={
            <Div className="flex flex-col divide-y rounded-lg border">
              {data.transactions.map((row) => (
                <Div key={row.id} className="flex flex-col gap-1 p-3 text-sm">
                  <Div className="flex items-baseline justify-between gap-3">
                    <Span className="min-w-0 font-medium">
                      {row.partnerName}
                    </Span>
                    <Span className="shrink-0 tabular-nums">
                      {formatMoney(row.amount, row.currency, intlLocale)}
                    </Span>
                  </Div>
                  <Span className="text-muted-foreground">
                    {[
                      formatDocDate(row.date, locale),
                      t(`list.direction.${row.direction}`),
                      row.description,
                    ].join(", ")}
                  </Span>
                  <Div className="flex justify-end">
                    {row.reversed
                      ? cellPill("reversed", t("list.reversed"), "muted")
                      : data.canManage
                        ? cellButton(t("reverse.titleShort"), () =>
                            openReverse(row.id),
                          )
                        : null}
                  </Div>
                </Div>
              ))}
            </Div>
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
              date: formatDocDate(row.date, locale),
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
      ) : null}
    </AdminReport>
  );
}
