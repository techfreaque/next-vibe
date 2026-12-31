"use client";

import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { PasswordFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/password-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function SystemMailStatus(): JSX.Element | null {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  if (!value) {
    return null;
  }
  return (
    <Div className="flex flex-col gap-1">
      <P>
        {value.sender && value.server
          ? t("ready", { sender: value.sender, server: value.server })
          : t("none")}
      </P>
      {value.captured && (
        <P className="text-sm text-muted-foreground">{t("captured")}</P>
      )}
    </Div>
  );
}
SystemMailStatus.cliWidget = true;

export function SystemMailForm({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <Div className="flex flex-col gap-4">
      {value ? (
        <P aria-live="polite">{t("sent", { email: value.sentTo })}</P>
      ) : (
        <>
          <EmailFieldWidget fieldName="sender" field={children.sender} />
          <TextFieldWidget fieldName="senderName" field={children.senderName} />
          <TextFieldWidget fieldName="host" field={children.host} />
          <NumberFieldWidget fieldName="port" field={children.port} />
          <TextFieldWidget
            fieldName="username"
            field={children.username}
            autoComplete="off"
          />
          <PasswordFieldWidget
            fieldName="password"
            field={children.password}
            autoComplete="new-password"
          />
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "submit", loadingText: "sending", icon: "send" }}
          />
        </>
      )}
    </Div>
  );
}
SystemMailForm.cliWidget = true;
