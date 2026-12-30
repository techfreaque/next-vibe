"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, type ReactNode, useState } from "react";

import definition from "./definition";

const rateLabels = {
  onTimeRate: "fields.onTimeRate",
  fillRate: "fields.fillRate",
  billAccuracyRate: "fields.billAccuracyRate",
  responseRate: "fields.responseRate",
} as const;

function usePerformanceFormats(): {
  percent: (value: number | null) => string;
  number: (value: number | null) => string;
} {
  const locale = useWidgetLocale();
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  return {
    percent: (value) => (value === null ? "-" : percent.format(value)),
    number: (value) => (value === null ? "-" : number.format(value)),
  };
}

function PerformancePeriod(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return null;
  }
  return (
    <DetailGrid columns={3}>
      <DetailField
        label={t("fields.period")}
        value={`${formatDocDate(data.fromOut, locale)} – ${formatDocDate(data.toOut, locale)}`}
      />
      <DetailField
        label={t("fields.rules")}
        value={t("performance.rulesSummary", {
          onTime: data.rules.onTimeWeight,
          fill: data.rules.fillRateWeight,
          bill: data.rules.billAccuracyWeight,
          response: data.rules.responseWeight,
        })}
      />
      <DetailField
        label={t("fields.thresholds")}
        value={t("performance.thresholds", {
          atRisk: data.rules.atRiskBelow,
          watch: data.rules.watchBelow,
        })}
      />
    </DetailGrid>
  );
}

function useRulesAction(): { label: string; onClick: () => void } {
  const data = useWidgetValue<typeof definition.GET>();
  const companyId = useWidgetForm<typeof definition.GET>()?.watch("companyId");
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return {
    label: t("performance.editRules"),
    onClick: () => {
      if (data?.canEditRules && companyId) {
        void import("./rules/definition").then(({ default: endpoint }) =>
          push(endpoint.POST, { data: { companyId, ...data.rules } }),
        );
      }
    },
  };
}

function VendorFilter(): JSX.Element {
  const companyId = useWidgetForm<typeof definition.GET>()?.watch("companyId");
  return (
    <EntityPickerFieldWidget
      fieldName="vendorId"
      field={definition.GET.fields.children.vendorId}
      listData={{ companyId }}
    />
  );
}

export function VendorPerformanceControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const action = useRulesAction();
  const { number, percent } = usePerformanceFormats();
  const [records, showRecords] = useState(false);
  const vendorFilter = <VendorFilter />;
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <CollectionButtons
      allowed={data?.canEditRules}
      main={action}
      filterFields={{ vendorId: vendorFilter }}
      toolbarLeading={
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-pressed={records}
          onClick={() => showRecords(!records)}
        >
          {records ? t("performance.title") : t("fields.vendors")}
        </Button>
      }
      header={<PerformancePeriod />}
      body={records ? undefined : <SenseDashboardWidget inline />}
      renderCell={(id, value, row) => {
        if (Object.hasOwn(rateLabels, id) && typeof value === "number") {
          return percent(value);
        }
        if (
          id === "orders" &&
          typeof value === "number" &&
          typeof row.deliveries === "number"
        ) {
          return `${number(value)} / ${number(row.deliveries)}`;
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function VendorPerformanceWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const action = useRulesAction();
  const fields = definition.GET.fields.children;
  return (
    <>
      {interactive && (
        <>
          <FormAlertWidget field={{}} />
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={fields.companyId}
          />
          <VendorFilter />
          <Div className="grid gap-3 @sm:grid-cols-2">
            <TextFieldWidget fieldName="from" field={fields.from} />
            <TextFieldWidget fieldName="to" field={fields.to} />
          </Div>
          {data?.canEditRules && (
            <Button type="button" variant="outline" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </>
      )}
      <PerformancePeriod />
      <SenseDashboardWidget inline />
    </>
  );
}
