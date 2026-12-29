"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useId } from "react";
import { z } from "zod";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import type bindingActions from "./[bindingId]/definition";
import definition from "./definition";
import {
  allowAiReviewField,
  autoDraftField,
  costDocumentField,
  nativeCurrencyField,
  providerSenderField,
  providerSubjectPrefixField,
  recipientField,
} from "./fields";

export function VendorMailBindingFormPage({
  title,
  description,
  consequence,
  submit,
  done,
  doneTitle,
  doneMessage,
  children,
}: {
  title: string;
  description: string;
  consequence?: string;
  submit: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  children?: ReactNode;
}): JSX.Element {
  const { canGoBack, pop } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <AdminForm
      title={title}
      description={description}
      saved={done}
      primaryAction={submit}
      secondaryActions={
        canGoBack && (
          <Button type="button" variant="outline" onClick={() => pop()}>
            {t("widget.cancel")}
          </Button>
        )
      }
      result={
        done && (
          <ResultBanner
            variant="success"
            title={doneTitle}
            message={doneMessage}
          />
        )
      }
    >
      {consequence && <Span className="text-sm">{consequence}</Span>}
      {children}
    </AdminForm>
  );
}

export function VendorMailBindingFields({
  sender,
  account,
  active,
}: {
  sender: ReactNode;
  account: ReactNode;
  active?: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <>
      <AdminFormSection title={t("widget.matchingSection")} columns={2}>
        {sender}
        <EmailFieldWidget fieldName="recipient" field={recipientField} />
        <EmailFieldWidget
          fieldName="providerSender"
          field={providerSenderField}
        />
        <TextFieldWidget
          fieldName="providerSubjectPrefix"
          field={providerSubjectPrefixField}
        />
      </AdminFormSection>
      <AdminFormSection title={t("widget.bookingSection")} columns={2}>
        {account}
        <CurrencySelectFieldWidget
          fieldName="nativeCurrency"
          field={nativeCurrencyField}
        />
        <SelectFieldWidget fieldName="costDocument" field={costDocumentField} />
      </AdminFormSection>
      <AdminFormSection title={t("widget.mode")}>
        <BooleanFieldWidget fieldName="autoDraft" field={autoDraftField} />
        <BooleanFieldWidget
          fieldName="allowAiReview"
          field={allowAiReviewField}
        />
        {active}
      </AdminFormSection>
    </>
  );
}

export function BindingAccountField({
  fallback,
}: {
  fallback: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof bindingActions.PATCH>();
  const { current } = useWidgetNavigation();
  const vendorId = z.uuid().safeParse(current?.params.urlPathParams?.vendorId);
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const id = useId();
  const { data } = useApiQuery({
    endpoint: definition.GET,
    urlPathParams: { vendorId: vendorId.success ? vendorId.data : "" },
    options: { enabled: interactive && vendorId.success },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const value = form?.watch("debitAccountId");
  if (!data?.accounts.length) {
    return <>{fallback}</>;
  }
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{t("fields.debitAccountId.label")}</Label>
      <Select
        value={value}
        disabled={disabled}
        onValueChange={(accountId) =>
          form.setValue("debitAccountId", accountId, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      >
        <SelectTrigger id={id} className="min-h-10">
          <SelectValue placeholder={t("fields.debitAccountId.placeholder")}>
            {data.accounts.find((account) => account.id === value)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {data.accounts.map((account) => (
            <SelectItem key={account.id} value={account.id}>
              {account.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Span className="text-xs text-muted-foreground">
        {t("fields.debitAccountId.description")}
      </Span>
    </Div>
  );
}

export function VendorMailBindingAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const companyId = useWidgetForm<typeof definition.POST>()?.watch("companyId");
  return (
    <VendorMailBindingFormPage
      title={t("add.title")}
      description={t("add.description")}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.binding !== undefined}
      doneTitle={t("add.success.title")}
      doneMessage={t("add.success.description")}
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
      />
    </VendorMailBindingFormPage>
  );
}
