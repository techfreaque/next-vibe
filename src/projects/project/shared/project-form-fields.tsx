"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { useWidgetForm } from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import type { JSX } from "react";

import { PartnerRoleFilter } from "@/contacts/enum";

import { ProjectBillingMode } from "../../enum";
import type { ProjectGetResponseOutput } from "../[projectId]/get/definition";
import type createDefinition from "../create/definition";
import type { projectEditableFields } from "./fields";

type ProjectFormChildren = Pick<
  (typeof createDefinition.POST)["fields"]["children"],
  Exclude<keyof typeof projectEditableFields, "code">
>;

/** Customer, billing and plan of a project, the same for new and edit. */
export function ProjectFormFields({
  fields,
  companyId,
  saved,
  showEndDate = true,
}: {
  fields: ProjectFormChildren;
  companyId: string | undefined;
  saved?: ProjectGetResponseOutput;
  showEndDate?: boolean;
}): JSX.Element {
  const form = useWidgetForm<typeof createDefinition.POST>();
  const [mode, currency, hourlyRate, fixedPrice] = form.watch([
    "billingMode",
    "currency",
    "hourlyRate",
    "fixedPrice",
  ]);
  const ofCompany = companyId ? { companyId } : undefined;
  // A price that is already set stays in view, whatever the billing.
  const showRate =
    mode !== ProjectBillingMode.FIXED_PRICE &&
    mode !== ProjectBillingMode.NON_BILLABLE
      ? true
      : typeof hourlyRate === "number";
  const showFixed =
    mode === ProjectBillingMode.FIXED_PRICE || typeof fixedPrice === "number";

  return (
    <>
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={withValue(fields.partnerId, undefined, null)}
          selectedLabel={saved?.partnerName ?? undefined}
          // Only contact records can be billed; customers come first.
          listData={{
            ...ofCompany,
            recordsOnly: true,
            role: PartnerRoleFilter.CUSTOMER,
          }}
        />
        <EntityPickerFieldWidget
          fieldName="managerEmployeeId"
          field={withValue(fields.managerEmployeeId, undefined, null)}
          selectedLabel={saved?.managerName ?? undefined}
          listData={ofCompany}
        />
        <DateFieldWidget
          fieldName="startDate"
          field={withValue(fields.startDate, undefined, null)}
        />
        {showEndDate && (
          <DateFieldWidget
            fieldName="endDate"
            field={withValue(fields.endDate, undefined, null)}
          />
        )}
      </Div>
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <SelectFieldWidget fieldName="billingMode" field={fields.billingMode} />
        {showRate && (
          <NumberFieldWidget
            fieldName="hourlyRate"
            presentation="money"
            currency={currency}
            field={withValue(fields.hourlyRate, undefined, null)}
          />
        )}
        {showFixed && (
          <NumberFieldWidget
            fieldName="fixedPrice"
            presentation="money"
            currency={currency}
            field={withValue(fields.fixedPrice, undefined, null)}
          />
        )}
        <NumberFieldWidget
          fieldName="budgetHours"
          presentation="quantity"
          field={withValue(fields.budgetHours, undefined, null)}
        />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={withValue(fields.currency, undefined, null)}
        />
      </Div>
      <TextareaFieldWidget
        fieldName="description"
        field={withValue(fields.description, undefined, null)}
      />
    </>
  );
}
