"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { AdminDestructiveConfirmation } from "next-vibe/unified-ui/_shared/admin-destructive-confirmation";
import {
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import type definition from "./definition";

export default function EndSubscriptionWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const response = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const submit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const [confirming, setConfirming] = useState(false);

  if (response?.endedAt) {
    return (
      <Div className="flex flex-col gap-1">
        <Span className="font-medium">{t("ended")}</Span>
        <Span>{formatDate(response.endedAt, locale, "PPpp")}</Span>
      </Div>
    );
  }
  if (responseOnly) {
    return <FormAlertWidget field={{}} />;
  }
  return (
    <Div className="flex flex-col gap-4">
      <FormAlertWidget field={{}} />
      <TextFieldWidget
        fieldName="subscriptionId"
        field={children.subscriptionId}
      />
      <TextFieldWidget fieldName="paymentId" field={children.paymentId} />
      <AdminDestructiveConfirmation
        locale={locale}
        open={confirming}
        onOpenChange={setConfirming}
        title={t("title")}
        description={t("confirm")}
        actionLabel={t("action")}
        onConfirm={() => submit?.()}
        trigger={
          <Button
            type="button"
            variant="destructive"
            disabled={!submit || isSubmitting}
          >
            {t("action")}
          </Button>
        }
      />
    </Div>
  );
}
