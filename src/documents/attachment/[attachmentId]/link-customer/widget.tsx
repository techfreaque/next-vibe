"use client";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import {
  FormField,
  FormItem,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";

import type definition from "./definition";

export function LinkCustomerWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const companyId = form?.watch("companyId");
  const [picked, setPicked] = useState<PickedCustomer>();
  const customerError =
    response?.success === false &&
    response.errorType.errorKey === ErrorResponseTypes.VALIDATION_ERROR.errorKey
      ? response.message
      : undefined;
  return (
    <WidgetShell layout="compact">
      {!customerError && <FormAlertWidget field={{}} />}
      {result ? (
        <>
          <P aria-live="polite">{t("linkCustomer.done", result)}</P>
          {interactive && navigation.canGoBack && (
            <Button onClick={() => navigation.pop()}>
              {t("list.widget.back")}
            </Button>
          )}
        </>
      ) : interactive && form ? (
        <>
          <FormField
            control={form.control}
            name="recordId"
            render={({ field, fieldState }) => (
              <FormItem>
                <CustomerPicker
                  companyId={companyId}
                  existingOnly
                  primary
                  placeholder={t("linkCustomer.pick")}
                  searchPlaceholder={t("linkCustomer.search")}
                  selected={picked?.id === field.value ? picked : undefined}
                  invalid={Boolean(fieldState.error || customerError)}
                  onSelect={(customer) => {
                    setPicked(customer);
                    field.onChange(customer.id);
                  }}
                />
                <FormMessage t={() => t("linkCustomer.pick")} />
                {customerError && (
                  <P role="alert" className="text-sm text-destructive">
                    {customerError}
                  </P>
                )}
              </FormItem>
            )}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "linkCustomer.title" }}
          />
        </>
      ) : null}
    </WidgetShell>
  );
}
