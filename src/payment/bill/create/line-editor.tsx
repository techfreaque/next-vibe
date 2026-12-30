"use client";

import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { type JSX, useEffect, useRef } from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { z } from "zod";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { DocumentDraftLines } from "@/finance/document-draft-lines";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import {
  newLineVatRate,
  useDocumentVatRates,
} from "@/finance/document-vat-rates";
import type { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import { calculateBillLine } from "./amounts";
import type definition from "./definition";
import { scopedTranslation } from "./i18n";

const categoryField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () =>
    (await import("@/chart-of-accounts/account/list/definition")).default.GET,
  labelField: "name",
  label: "post.widget.category",
  placeholder: "post.widget.categoryPlaceholder",
  schema: z.uuid().optional(),
});

export function BillLineEditor({
  money,
  lineSettlement,
}: {
  money: (amount: number) => string;
  lineSettlement?: typeof LINE_SETTLEMENT_V1;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const disabled = useWidgetDisabled();
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "lineItems",
  });
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const companyId = useWatch({ control: form.control, name: "companyId" });
  const vatRates = useDocumentVatRates(companyId, interactive && !disabled);
  const lines = useWatch({ control: form.control, name: "lineItems" }) ?? [];
  const previousCompany = useRef(companyId);

  useEffect(() => {
    if (previousCompany.current && previousCompany.current !== companyId) {
      (form.getValues("lineItems") ?? []).forEach((line, index) => {
        if (line.expenseAccountId) {
          form.setValue(`lineItems.${index}.expenseAccountId`, undefined, {
            shouldDirty: true,
          });
        }
      });
    }
    previousCompany.current = companyId;
  }, [companyId, form]);

  // The bill opens with one empty line, ready to type.
  const usualRate = newLineVatRate(vatRates, lines);
  const lineRemoved = useRef(false);
  useEffect(() => {
    if (interactive && fields.length === 0 && !lineRemoved.current) {
      replace([
        {
          description: "",
          quantity: 1,
          unitPrice: Number.NaN,
          taxRate: usualRate,
        },
      ]);
    }
  }, [fields.length, interactive, replace, usualRate]);
  const firstRate = useRef(false);
  const ratesReady = vatRates.length > 0;
  useEffect(() => {
    if (!interactive || !ratesReady || firstRate.current) {
      return;
    }
    firstRate.current = true;
    const usual = newLineVatRate(vatRates, []);
    (form.getValues("lineItems") ?? []).forEach((line, index) => {
      if (!line.description && !line.taxRate) {
        form.setValue(`lineItems.${index}.taxRate`, usual);
      }
    });
  }, [form, interactive, ratesReady, vatRates]);

  return (
    <DocumentDraftLines
      locale={locale}
      disabled={disabled}
      maxLines={100}
      framed={false}
      labels={{
        title: t("post.widget.items"),
        description: t("post.widget.item"),
        descriptionPlaceholder: t("post.widget.linePlaceholder"),
        quantity: t("post.widget.quantity"),
        unitPrice: t("post.widget.unitPrice"),
        taxRate: t("post.widget.taxRate"),
        total: t("post.widget.lineTotal"),
        add: t("post.widget.addItem"),
        remove: t("post.widget.removeItem"),
        empty: t("post.widget.itemsHint"),
      }}
      rows={fields.map((field, index) => {
        const line = lines[index] ?? field;
        const errors = form.formState.errors.lineItems?.[index];
        const total = calculateBillLine(line, lineSettlement).lineTotal;
        const taxControl = (
          <DocumentVatPicker
            rates={vatRates}
            value={line.taxRate}
            label={t("post.widget.taxRate")}
            manualLabel={t("post.widget.manualTaxRate")}
            disabled={disabled}
            invalid={Boolean(errors?.taxRate)}
            onChange={(rate) =>
              form.setValue(`lineItems.${index}.taxRate`, rate, {
                shouldDirty: true,
                shouldValidate: form.formState.isSubmitted,
              })
            }
          />
        );
        return {
          ...line,
          taxControl,
          descriptionExtra:
            interactive && companyId ? (
              <AccountFieldWidget
                field={{ ...categoryField, disabled }}
                fieldName={`lineItems.${index}.expenseAccountId`}
                companyId={companyId}
                types={["EXPENSE"]}
                presentation="cost"
                costDescription={line.description}
              />
            ) : undefined,
          id: field.id,
          formattedTotal: Number.isFinite(total) ? money(total) : "",
          errors: {
            description: Boolean(errors?.description),
            quantity: Boolean(errors?.quantity),
            unitPrice: Boolean(errors?.unitPrice),
            taxRate: Boolean(errors?.taxRate),
          },
        };
      })}
      onDescription={(index, description) =>
        form.setValue(`lineItems.${index}.description`, description, {
          shouldDirty: true,
          shouldValidate: Boolean(
            form.formState.errors.lineItems?.[index]?.description,
          ),
        })
      }
      onNumber={(index, key, value) =>
        form.setValue(`lineItems.${index}.${key}`, value, {
          shouldDirty: true,
          shouldValidate: form.formState.isSubmitted,
        })
      }
      onClearPrice={(index) =>
        form.setValue(`lineItems.${index}.unitPrice`, Number.NaN, {
          shouldDirty: true,
          shouldValidate: form.formState.isSubmitted,
        })
      }
      onAdd={() =>
        append({
          description: "",
          quantity: 1,
          unitPrice: Number.NaN,
          taxRate: usualRate,
        })
      }
      onRemove={(index) => {
        lineRemoved.current = true;
        remove(index);
      }}
    />
  );
}
