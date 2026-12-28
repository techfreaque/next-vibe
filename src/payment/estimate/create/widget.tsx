"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatMoneyAmount,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";
import { useFieldArray, useWatch } from "react-hook-form";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import partnerDefinition from "@/contacts/partner/[partnerId]/get/definition";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentDraftLines } from "@/finance/document-draft-lines";
import { DocumentField, DocumentTotalBar } from "@/finance/document-form";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import {
  newLineVatRate,
  useDocumentVatRates,
} from "@/finance/document-vat-rates";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

import { calculateInvoiceLine } from "../../invoice/line/amounts";
import type definition from "./definition";

export function EstimateCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();

  const form = useWidgetForm<typeof definition.POST>();
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "lines",
  });
  const lineValues = useWatch({ control: form.control, name: "lines" });
  const watched = Array.isArray(lineValues) ? lineValues : [];
  const disabled = useWidgetDisabled();
  const locale = useWidgetLocale();
  const [currency, companyId, partnerId] = useWatch({
    control: form.control,
    name: ["currency", "companyId", "partnerId"],
  });
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const vatRates = useDocumentVatRates(
    companyId,
    interactive && !data?.estimate,
  );
  const workspace = useWorkspaceCompany();
  const denomination =
    currency ??
    workspace?.companies.find((company) => company.id === companyId)?.currency;
  const money = (n: number): string =>
    denomination
      ? formatMoney(n, denomination, locale)
      : formatMoneyAmount(n, locale);
  const settlement =
    denomination && supportsLineCentSettlement(denomination)
      ? LINE_SETTLEMENT_V1
      : undefined;
  const calculated = watched.map((line) =>
    calculateInvoiceLine(
      {
        quantity: line.quantity ?? 1,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate ?? 0,
      },
      settlement,
    ),
  );
  const gross = calculated.reduce(
    (total, line) => total + Math.round(line.lineTotal * 10000),
    0,
  );
  const vat = calculated.reduce(
    (total, line) => total + Math.round(line.taxAmount * 10000),
    0,
  );
  // Who the quote is for; a quote started elsewhere may only carry a name.
  const [picked, setPicked] = useState<PickedCustomer>();
  const [typedName, typedEmail] = useWatch({
    control: form.control,
    name: ["customerName", "customerEmail"],
  });
  const contact = useApiQuery({
    endpoint: partnerDefinition.GET,
    urlPathParams: { partnerId: partnerId ?? "" },
    options: { enabled: interactive && Boolean(partnerId) },
    logger,
    user,
  }).data;
  const customer = partnerId
    ? contact?.id === partnerId
      ? { name: contact.name, email: contact.email }
      : picked?.id === partnerId
        ? picked
        : undefined
    : typedName
      ? { name: typedName, email: typedEmail ?? null }
      : undefined;

  // The quote opens with one empty line, ready to type.
  const lineRemoved = useRef(false);
  const saved = Boolean(data?.estimate);
  const usualRate = newLineVatRate(vatRates, watched);
  useEffect(() => {
    if (interactive && !saved && fields.length === 0 && !lineRemoved.current) {
      replace([
        { description: "", quantity: 1, unitPrice: 0, taxRate: usualRate },
      ]);
    }
  }, [fields.length, interactive, replace, saved, usualRate]);
  const firstRate = useRef(false);
  const ratesReady = vatRates.length > 0;
  useEffect(() => {
    if (!interactive || !ratesReady || firstRate.current) {
      return;
    }
    firstRate.current = true;
    const usual = newLineVatRate(vatRates, []);
    (form.getValues("lines") ?? []).forEach((line, index) => {
      if (!line.description && !line.taxRate) {
        form.setValue(`lines.${index}.taxRate`, usual);
      }
    });
  }, [form, interactive, ratesReady, vatRates]);

  const handleSend = (estimateId: string): void => {
    void import("../[estimateId]/send/definition").then((send) =>
      navigation.push(send.default.POST, {
        urlPathParams: { estimateId },
        renderInModal: true,
      }),
    );
  };
  const handleView = (estimateId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[estimateId]/get/definition");
      navigation.push(def.default.GET, {
        urlPathParams: { estimateId },
      });
    })();
  };

  if (data?.estimate) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("post.response.success")}
          message={`${data.estimate.estimateNumber} · ${formatMoney(data.estimate.total, data.estimate.currency, locale)}`}
        >
          <Div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              type="button"
              onClick={() => handleSend(data.estimate.id)}
            >
              {t("post.widget.send")}
            </Button>
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={() => handleView(data.estimate.id)}
            >
              {t("post.widget.viewButton")}
            </Button>
          </Div>
        </ResultBanner>
      </WidgetShell>
    );
  }
  return (
    <AdminRecordDetail
      wideBody
      title={t("post.title")}
      subtitle={t("post.description")}
      backButton={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("post.widget.back")}
          </Button>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={withValue(field.children.companyId, undefined, null)}
        />
        {interactive ? (
          <DocumentField label={t("partnerId.label")}>
            <CustomerPicker
              companyId={companyId}
              selected={customer}
              disabled={disabled}
              onSelect={(choice) => {
                setPicked(choice);
                form.setValue("partnerId", choice.id, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
          </DocumentField>
        ) : (
          <EntityPickerFieldWidget
            fieldName="partnerId"
            field={withValue(field.children.partnerId, undefined, null)}
          />
        )}
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-[2fr_1fr_1fr]">
          <Div className="min-w-0 @md:col-span-2 @2xl:col-span-1">
            <DocumentField label={t("title.label")}>
              <TextFieldWidget
                fieldName="title"
                field={{
                  ...withValue(field.children.title, undefined, null),
                  label: undefined,
                  description: undefined,
                }}
              />
            </DocumentField>
          </Div>
          <DocumentField label={t("validUntil.label")}>
            <DateFieldWidget
              fieldName="validUntil"
              utcCalendarDay
              field={{
                ...withValue(field.children.validUntil, undefined, null),
                label: undefined,
                description: undefined,
              }}
            />
          </DocumentField>
          <DocumentField label={t("currency.label")}>
            <SelectFieldWidget
              fieldName="currency"
              field={{
                ...field.children.currency,
                label: undefined,
                description: undefined,
              }}
            />
          </DocumentField>
        </Div>
        <DocumentDraftLines
          locale={locale}
          disabled={disabled}
          maxLines={500}
          framed={false}
          labels={{
            title: t("lines.label"),
            description: t("post.widget.item"),
            descriptionPlaceholder: t("post.widget.linePlaceholder"),
            quantity: t("post.widget.quantity"),
            unitPrice: t("post.widget.price"),
            taxRate: t("post.widget.vatRate"),
            total: t("post.response.estimate.total"),
            add: t("post.widget.add"),
            remove: t("post.widget.remove"),
            empty: t("post.widget.empty"),
            invalid: t("post.errors.validation.description"),
          }}
          rows={fields.map((row, i) => {
            const line = watched[i] ?? row;
            const errors = form.formState.errors.lines?.[i];
            const taxControl = (
              <DocumentVatPicker
                rates={vatRates}
                value={line.taxRate ?? 0}
                label={t("post.widget.vatRate")}
                manualLabel={t("post.widget.otherRate")}
                disabled={disabled}
                invalid={Boolean(errors?.taxRate)}
                onChange={(value) =>
                  form.setValue(`lines.${i}.taxRate`, value, {
                    shouldDirty: true,
                  })
                }
              />
            );
            return {
              id: row.id,
              description: line.description,
              quantity: line.quantity ?? 1,
              unitPrice: line.unitPrice,
              taxRate: line.taxRate ?? 0,
              formattedTotal: money(calculated[i]?.lineTotal ?? 0),
              taxControl,
              errors: {
                description: Boolean(errors?.description),
                quantity: Boolean(errors?.quantity),
                unitPrice: Boolean(errors?.unitPrice),
                taxRate: Boolean(errors?.taxRate),
              },
            };
          })}
          onAdd={() =>
            append({
              description: "",
              quantity: 1,
              unitPrice: 0,
              taxRate: newLineVatRate(vatRates, form.getValues("lines") ?? []),
            })
          }
          onRemove={(index) => {
            lineRemoved.current = true;
            remove(index);
          }}
          onNumber={(i, key, value) =>
            form.setValue(`lines.${i}.${key}`, value, { shouldDirty: true })
          }
          onDescription={(i, desc) =>
            form.setValue(`lines.${i}.description`, desc, { shouldDirty: true })
          }
        />
        <SectionGroup
          title={t("post.widget.more")}
          collapsible
          defaultOpen={false}
        >
          <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
            <TextFieldWidget
              fieldName="notes"
              field={withValue(field.children.notes, undefined, null)}
            />
            <TextFieldWidget
              fieldName="terms"
              field={withValue(field.children.terms, undefined, null)}
            />
          </Div>
        </SectionGroup>
        <DocumentTotalBar
          label={t("post.response.estimate.total")}
          total={money(gross / 10000)}
          breakdown={`${t("post.response.estimate.subtotal")} ${money((gross - vat) / 10000)} · ${t("post.response.estimate.taxAmount")} ${money(vat / 10000)}`}
        >
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" }}
          />
        </DocumentTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}
