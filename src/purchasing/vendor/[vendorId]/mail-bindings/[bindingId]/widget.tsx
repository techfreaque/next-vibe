"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import {
  BindingAccountField,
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
  const companyId =
    useWidgetForm<typeof definition.PATCH>()?.watch("companyId");
  return (
    <VendorMailBindingFormPage
      title={t("edit.title")}
      description={t("edit.description")}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.saveChanges" }}
        />
      }
      done={data?.binding !== undefined}
      doneTitle={t("edit.success.title")}
      doneMessage={t("edit.success.description")}
    >
      <VendorMailBindingFields
        sender={
          <EmailFieldWidget fieldName="sender" field={field.children.sender} />
        }
        account={
          <BindingAccountField
            fallback={
              <AccountFieldWidget
                fieldName="debitAccountId"
                field={field.children.debitAccountId}
                prefer={["EXPENSE"]}
                companyId={companyId}
              />
            }
          />
        }
        active={
          <BooleanFieldWidget
            fieldName="isActive"
            field={field.children.isActive}
          />
        }
      />
    </VendorMailBindingFormPage>
  );
}

export function VendorMailBindingRemoveWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  return (
    <VendorMailBindingFormPage
      title={t("remove.title")}
      description={t("remove.description")}
      consequence={t("remove.consequence")}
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
