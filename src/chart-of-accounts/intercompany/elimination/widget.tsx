"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { cellPill } from "../widget-parts";
import type definition from "./definition";
import type { IntercompanyEliminationResponse } from "./definition";

type Line = IntercompanyEliminationResponse["balanceLines"][number];

export function IntercompanyEliminationWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const form = useWidgetForm<typeof definition.GET>();
  const activeCompany = useToolCompanyId();
  const companyId = form?.watch("companyId");
  useEffect(() => {
    if (activeCompany && !form?.getValues("companyId")) {
      form?.setValue("companyId", activeCompany);
    }
  }, [activeCompany, form]);
  const c = field.children;
  const money = (amount: string, currency: string): string =>
    formatMoney(amount, currency, intlLocale);

  const lineTable = (label: string, lines: readonly Line[]): JSX.Element => (
    <RecordTable
      label={label}
      empty={{
        title: t("elimination.noLines"),
        message: t("elimination.noLinesHint"),
      }}
      compact={
        <DetailGrid columns={1}>
          {lines.map((line) => (
            <DetailField
              key={`${line.companyId}-${line.accountId}`}
              label={`${line.companyName}, ${line.accountCode} ${line.accountName}`}
              value={
                line.debit === "0.00"
                  ? `${t("elimination.credit")} ${money(line.credit, line.currency)}`
                  : `${t("elimination.debit")} ${money(line.debit, line.currency)}`
              }
            />
          ))}
        </DetailGrid>
      }
      columns={[
        { id: "company", label: t("fields.companyId") },
        { id: "account", label: t("elimination.account") },
        { id: "debit", label: t("elimination.debit"), numeric: true },
        { id: "credit", label: t("elimination.credit"), numeric: true },
      ]}
      rows={lines.map((line) => ({
        id: `${line.companyId}-${line.accountId}`,
        cells: {
          company: line.companyName,
          account: `${line.accountCode} ${line.accountName}`,
          debit: line.debit === "0.00" ? "" : money(line.debit, line.currency),
          credit:
            line.credit === "0.00" ? "" : money(line.credit, line.currency),
        },
      }))}
    />
  );

  return (
    <AdminReport
      title={t("elimination.title")}
      description={t("elimination.description")}
      runFor={companyId}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <TextFieldWidget fieldName="from" field={c.from} />
          <TextFieldWidget fieldName="asOf" field={c.asOf} />
        </>
      }
      submit={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "elimination.show" }}
        />
      }
    >
      {data ? (
        <Div className="flex flex-col gap-4">
          {data.pairs.length > 0 ? (
            <ResultBanner
              variant={data.openDifferences > 0 ? "warning" : "success"}
              title={
                data.openDifferences > 0
                  ? t("elimination.differences", {
                      count: data.openDifferences,
                    })
                  : t("elimination.allMatched")
              }
              message={t("elimination.scope", {
                count: data.companies.length,
                from: formatDocDate(data.period.from, locale),
                asOf: formatDocDate(data.period.asOf, locale),
              })}
            />
          ) : null}
          {data.hiddenCompanies > 0 ? (
            <ResultBanner
              variant="info"
              title={t("elimination.hidden", { count: data.hiddenCompanies })}
            />
          ) : null}
          <RecordTable
            label={t("elimination.pairs")}
            empty={{
              title: t("elimination.noPairs"),
              message: t("elimination.noPairsHint"),
            }}
            compact={
              <DetailGrid columns={1}>
                {data.pairs.map((pair) => (
                  <DetailField
                    key={`${pair.companyId}-${pair.partnerCompanyId}`}
                    label={`${pair.companyName} / ${pair.partnerName}`}
                    value={t(`elimination.status.${pair.status}`)}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "pair", label: t("elimination.pair") },
              {
                id: "company",
                label: t("elimination.companyView"),
                numeric: true,
              },
              {
                id: "partner",
                label: t("elimination.partnerView"),
                numeric: true,
              },
              {
                id: "difference",
                label: t("elimination.difference"),
                numeric: true,
              },
              { id: "status", label: t("links.state") },
            ]}
            rows={data.pairs.map((pair) => ({
              id: `${pair.companyId}-${pair.partnerCompanyId}`,
              cells: {
                pair: `${pair.companyName} / ${pair.partnerName}`,
                company: money(pair.companyNet, pair.currency),
                partner:
                  pair.partnerNet === null
                    ? "-"
                    : money(pair.partnerNet, pair.currency),
                difference:
                  pair.difference === null
                    ? "-"
                    : money(pair.difference, pair.currency),
                status: cellPill(
                  pair.status,
                  t(`elimination.status.${pair.status}`),
                  pair.status === "matched" ? "success" : "warning",
                ),
              },
            }))}
          />
          {data.pairs.length > 0 ? (
            <>
              {lineTable(t("elimination.balanceLines"), data.balanceLines)}
              {lineTable(t("elimination.resultLines"), data.resultLines)}
            </>
          ) : null}
        </Div>
      ) : null}
    </AdminReport>
  );
}
