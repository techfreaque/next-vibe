"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  useWidgetForm,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import type { JSX } from "react";
import { useWatch } from "react-hook-form";

import type definition from "../definition";
import { suggestSignupEmail } from "../email-suggestion";

/** The address, with a correction to click for a mistyped mail domain. */
export function SignupEmailField({
  field,
}: {
  field: (typeof definition.POST)["fields"]["children"]["email"];
}): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const email = useWatch({ control: form.control, name: "email" });
  const suggested =
    typeof email === "string" ? suggestSignupEmail(email) : null;
  return (
    <>
      <EmailFieldWidget fieldName="email" field={field} />
      {suggested && (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0"
          onClick={() =>
            form.setValue("email", suggested, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        >
          {t("confirmation.suggestion", { email: suggested })}
        </Button>
      )}
    </>
  );
}
