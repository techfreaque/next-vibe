"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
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
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectInvoiceMode } from "../../../enum";
import {
  ProjectsBackButton,
  useHoursLabel,
} from "../../../shared/widget-parts";
import type definition from "./definition";

export function ProjectInvoiceWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();
  const form = useWidgetForm<typeof definition.POST>();
  const mode = form?.watch("mode") ?? ProjectInvoiceMode.HOURS;
  const c = field.children;

  if (data !== undefined) {
    const invoice = data.invoice;
    const money = (amount: number): string =>
      formatMoney(amount, invoice.currency, locale);
    const openInvoice = (): void => {
      void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
        navigation.push(def.default.GET, {
          urlPathParams: { invoiceId: invoice.invoiceId },
        }),
      );
    };
    return (
      <AdminForm
        title={t("projectInvoice.success.title")}
        description={invoice.number}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openInvoice}>
            {t("widget.openInvoice")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("projectInvoice.success.title")}
          message={t("projectInvoice.success.description")}
        />
        <DetailGrid columns={2}>
          {invoice.mode === ProjectInvoiceMode.HOURS ? (
            <DetailField
              label={t("fields.hours.label")}
              value={t("widget.hoursInEntries", {
                hours: hours(invoice.hours),
                entries: String(invoice.entryCount),
              })}
            />
          ) : null}
          <DetailField
            label={t("response.lineCount")}
            value={String(invoice.lineCount)}
          />
          <DetailField
            label={t("response.netAmount")}
            value={money(invoice.netAmount)}
          />
          <DetailField
            label={t("response.taxAmount")}
            value={money(invoice.taxAmount)}
          />
          <DetailField
            label={t("response.invoiceTotal")}
            value={money(invoice.total)}
          />
        </DetailGrid>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("projectInvoice.title")}
      description={t("projectInvoice.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.createInvoice" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionInvoice")} columns={2}>
        <SelectFieldWidget fieldName="mode" field={c.mode} />
        <NumberFieldWidget
          fieldName="taxRate"
          field={withValue(c.taxRate, undefined, null)}
        />
        {mode === ProjectInvoiceMode.HOURS ? (
          <>
            <DateFieldWidget
              fieldName="upToDate"
              field={withValue(c.upToDate, undefined, null)}
            />
            <SelectFieldWidget fieldName="grouping" field={c.grouping} />
          </>
        ) : (
          <>
            <NumberFieldWidget
              fieldName="milestoneAmount"
              field={withValue(c.milestoneAmount, undefined, null)}
            />
            <TextFieldWidget
              fieldName="milestoneDescription"
              field={withValue(c.milestoneDescription, undefined, null)}
            />
          </>
        )}
      </AdminFormSection>
      <ResultBanner
        variant="info"
        title={t("projectInvoice.title")}
        message={
          mode === ProjectInvoiceMode.HOURS
            ? t("projectInvoice.widget.hoursHint")
            : t("projectInvoice.widget.milestoneHint")
        }
      />
    </AdminForm>
  );
}
