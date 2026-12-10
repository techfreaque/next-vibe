"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  BindingAccountSelect,
  bindingFormContext,
  VendorMailBindingFields,
  VendorMailBindingFormPage,
} from "../form-page";
import type definition from "./definition";

export function VendorMailBindingEditWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const [companyId, debitAccountId] = form.watch([
    "companyId",
    "debitAccountId",
  ]);
  const { accounts } = bindingFormContext;
  return (
    <VendorMailBindingFormPage
      title={t("edit.title")}
      description={t("edit.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.saveChanges" }}
        />
      }
      done={data?.binding !== undefined}
      doneTitle={t("edit.success.title")}
      doneMessage={t("edit.success.description")}
    >
      <VendorMailBindingFields>
        <EmailFieldWidget fieldName="sender" field={field.children.sender} />
        {accounts.length > 0 ? (
          <BindingAccountSelect
            value={debitAccountId}
            onChange={(id) =>
              form.setValue("debitAccountId", id, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            accounts={accounts}
            label={t("fields.debitAccountId.label")}
            description={t("fields.debitAccountId.description")}
            placeholder={t("widget.chooseAccount")}
          />
        ) : (
          <EntityPickerFieldWidget
            fieldName="debitAccountId"
            field={field.children.debitAccountId}
            listData={{ companyId, postableOnly: true }}
          />
        )}
        <EmailFieldWidget
          fieldName="recipient"
          field={field.children.recipient}
        />
        <CurrencySelectFieldWidget
          fieldName="nativeCurrency"
          field={field.children.nativeCurrency}
        />
        <SelectFieldWidget
          fieldName="costDocument"
          field={field.children.costDocument}
        />
        <EmailFieldWidget
          fieldName="providerSender"
          field={field.children.providerSender}
        />
        <TextFieldWidget
          fieldName="providerSubjectPrefix"
          field={field.children.providerSubjectPrefix}
        />
        <BooleanFieldWidget
          fieldName="autoDraft"
          field={field.children.autoDraft}
        />
        <BooleanFieldWidget
          fieldName="allowAiReview"
          field={field.children.allowAiReview}
        />
        <BooleanFieldWidget
          fieldName="isActive"
          field={field.children.isActive}
        />
      </VendorMailBindingFields>
    </VendorMailBindingFormPage>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VendorMailBindingRemoveWidget(_props: {
  field: (typeof definition.DELETE)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  return (
    <VendorMailBindingFormPage
      title={t("remove.title")}
      description={t("remove.description")}
      consequence={t("remove.consequence")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.DELETE>
          field={{ text: "remove.title", variant: "destructive" }}
        />
      }
      done={data?.removedId !== undefined}
      doneTitle={t("remove.success.title")}
      doneMessage={t("remove.success.description")}
    />
  );
}
