"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import type { JSX, ReactNode } from "react";

import { PartnerRoleFilter } from "@/contacts/enum";

import { ActivityAssigneePicker } from "../../activity/shared/assignee-picker";
import { OpportunityStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { CrmFields } from "../../shared/form-page";
import type { CrmOpportunityGetResponseOutput } from "../[opportunityId]/get/definition";
import type createDefinition from "../create/definition";
import type { opportunityEditableFields } from "./fields";

type OpportunityFormChildren = Pick<
  (typeof createDefinition.POST)["fields"]["children"],
  keyof typeof opportunityEditableFields
>;

/** Who buys, for how much and when: the same for a new deal and an edit. */
export function OpportunityFormFields({
  fields,
  companyId,
  saved,
  stageField,
}: {
  fields: OpportunityFormChildren;
  companyId: string | undefined;
  saved?: CrmOpportunityGetResponseOutput;
  /** A new deal may start in a later stage; an edit moves it on the record. */
  stageField?: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof createDefinition.POST>();
  const [partnerId, currency, ownerUserId] = form.watch([
    "partnerId",
    "currency",
    "ownerUserId",
  ]);
  const { errors } = form.formState;
  // A contact brings its own address: ask for a prospect's only without one.
  const showProspect =
    !partnerId ||
    Boolean(
      saved?.companyName || saved?.contactName || saved?.email || saved?.phone,
    );
  // A closed deal keeps its forecast until it is reopened.
  const forecast = !saved || saved.status === OpportunityStatus.OPEN;

  return (
    <>
      <EntityPickerFieldWidget
        fieldName="partnerId"
        field={fields.partnerId}
        selectedLabel={(partnerId && saved?.customer) || undefined}
        listData={{
          ...(companyId ? { companyId } : undefined),
          recordsOnly: true,
          role: PartnerRoleFilter.CUSTOMER,
        }}
      />
      {showProspect && (
        <CrmFields>
          <TextFieldWidget fieldName="companyName" field={fields.companyName} />
          <TextFieldWidget fieldName="contactName" field={fields.contactName} />
          <EmailFieldWidget fieldName="email" field={fields.email} />
          <TextFieldWidget fieldName="phone" field={fields.phone} />
        </CrmFields>
      )}
      <CrmFields>
        {forecast && (
          <NumberFieldWidget
            fieldName="expectedRevenue"
            presentation="money"
            currency={currency ?? saved?.currency}
            field={fields.expectedRevenue}
          />
        )}
        {forecast && (
          <DateFieldWidget
            fieldName="expectedCloseDate"
            field={fields.expectedCloseDate}
          />
        )}
        <ActivityAssigneePicker
          owner
          create={!saved}
          companyId={companyId}
          value={ownerUserId}
          savedName={saved?.ownerName}
          onChange={(value) =>
            form.setValue("ownerUserId", value, { shouldDirty: true })
          }
        />
        <TextFieldWidget fieldName="source" field={fields.source} />
      </CrmFields>
      <TextareaFieldWidget fieldName="description" field={fields.description} />
      <AdminFormMore
        title={t("widget.sectionMore")}
        expanded={Boolean(
          saved?.tags.length ||
          errors.probability ||
          errors.currency ||
          errors.tags,
        )}
      >
        {stageField}
        {forecast && (
          <NumberFieldWidget
            fieldName="probability"
            presentation="quantity"
            field={fields.probability}
          />
        )}
        {/* The quote was made in the deal's currency. */}
        {!saved?.estimate && (
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={fields.currency}
          />
        )}
        <Div className="@lg:col-span-2">
          <TagsFieldWidget fieldName="tags" field={fields.tags} />
        </Div>
      </AdminFormMore>
    </>
  );
}
