"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import type { JSX, ReactNode } from "react";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import { PartnerIdPicker } from "@/contacts/partner/shared/customer-picker";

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
  const workspace = useWorkspaceCompany();
  const companyCurrency = workspace?.companies.find(
    ({ id }) => id === companyId,
  )?.currency;
  const { errors } = form.formState;
  // A contact brings its own address: ask for a prospect's only without one.
  const showProspect =
    !partnerId ||
    Boolean(
      saved?.companyName || saved?.contactName || saved?.email || saved?.phone,
    );
  // A closed deal keeps its forecast until it is reopened.
  const forecast = !saved || saved.status === OpportunityStatus.OPEN;

  const contactPicker = (
    <Div className="min-w-0 space-y-2">
      <Label className="flex min-h-5 items-center">
        {t("fields.partnerId.label")}
      </Label>
      <PartnerIdPicker
        companyId={companyId}
        partnerId={partnerId ?? undefined}
        knownName={saved?.customer}
        invalid={errors.partnerId !== undefined}
        onSelect={(id) =>
          form.setValue("partnerId", id, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
        onClear={() => form.setValue("partnerId", null, { shouldDirty: true })}
      />
    </Div>
  );
  return (
    <>
      {saved && contactPicker}
      {showProspect && (
        <CrmFields>
          <TextFieldWidget fieldName="contactName" field={fields.contactName} />
          <TextFieldWidget fieldName="phone" field={fields.phone} />
        </CrmFields>
      )}
      {forecast && (
        <NumberFieldWidget
          fieldName="expectedRevenue"
          presentation="money"
          currency={currency ?? saved?.currency ?? companyCurrency ?? undefined}
          field={fields.expectedRevenue}
        />
      )}
      <AdminFormMore
        title={t("widget.sectionMore")}
        expanded={Boolean(
          saved ||
          errors.expectedCloseDate ||
          errors.description ||
          errors.companyName ||
          errors.contactName ||
          errors.email ||
          errors.phone ||
          errors.source ||
          errors.probability ||
          errors.currency ||
          errors.tags,
        )}
      >
        {!saved && contactPicker}
        {forecast && (
          <DateFieldWidget
            fieldName="expectedCloseDate"
            field={fields.expectedCloseDate}
            utcCalendarDay
          />
        )}
        <TextareaFieldWidget
          fieldName="description"
          field={fields.description}
        />
        {showProspect && (
          <>
            <TextFieldWidget
              fieldName="companyName"
              field={fields.companyName}
            />
            <EmailFieldWidget fieldName="email" field={fields.email} />
          </>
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
