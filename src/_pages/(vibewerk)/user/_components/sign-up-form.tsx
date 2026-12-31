"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { PasswordFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/password-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";
import { useWatch } from "react-hook-form";

import {
  authPageHref,
  CALLBACK_URL_PARAM,
} from "@/user/public/login/callback-url";
import type definition from "@/user/public/signup/definition";
import { AcceptTermsField } from "@/user/public/signup/widget/accept-terms-field";
import { SignupEmailField } from "@/user/public/signup/widget/email-field";
import { PasswordMatchIndicator } from "@/user/public/signup/widget/password-match-indicator";
import { PasswordStrengthIndicator } from "@/user/public/signup/widget/password-strength-indicator";
import { SignupSteps } from "@/user/public/signup/widget/steps";

interface SignUpFormProps {
  field: (typeof definition.POST)["fields"];
}

/** Name, address, password, consent: nothing of the chat offer. */
export function SignUpForm({ field }: SignUpFormProps): JSX.Element {
  return (
    <SignupSteps>
      <Fields field={field} />
    </SignupSteps>
  );
}

function Fields({ field: { children } }: SignUpFormProps): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const callbackUrl = useSearchParams().get(CALLBACK_URL_PARAM);
  // The account has a private and a public name. Here a person has one.
  const name = useWatch({ control: form.control, name: "privateName" });
  useEffect(() => {
    form.setValue("publicName", name ?? "");
  }, [form, name]);

  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader className="gap-1.5 p-6 pb-2 text-center sm:p-8 sm:pb-2">
        <CardTitle className="text-2xl tracking-tight">
          {t("form.title")}
        </CardTitle>
        <CardDescription>{t("form.description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 p-6 pt-4 sm:p-8 sm:pt-4">
        <TextFieldWidget fieldName="privateName" field={children.privateName} />
        <SignupEmailField field={children.email} />
        <PasswordFieldWidget
          fieldName="password"
          field={children.password}
          autoComplete="new-password"
        />
        <PasswordStrengthIndicator />
        <PasswordFieldWidget
          fieldName="confirmPassword"
          field={children.confirmPassword}
          autoComplete="new-password"
        />
        <PasswordMatchIndicator />
        <AcceptTermsField termsPath="terms" privacyPath="privacy" />
        <FormAlertWidget field={children.formAlert} />
        <SubmitButtonWidget<typeof definition.POST>
          field={children.submitButton}
        />
        <Div className="flex justify-center border-t pt-4 text-sm">
          <Link
            href={authPageHref(locale, "login", callbackUrl)}
            className="inline-flex min-h-11 items-center rounded-sm text-primary transition-colors hover:underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            {t("footer.alreadyHaveAccount")}
          </Link>
        </Div>
      </CardContent>
    </Card>
  );
}
