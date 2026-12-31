"use client";

import { hasPage } from "next-vibe/core/site/has-page";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import type definition from "../definition";

/** Plain text on a site that does not have the page (yet). */
function LegalLink({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  return hasPage(path) ? (
    <Link
      href={`/${locale}/${path}`}
      className="underline hover:text-foreground"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </Link>
  ) : (
    <>{children}</>
  );
}

/** The required consent. Both paths are below the locale. */
export function AcceptTermsField({
  termsPath,
  privacyPath,
}: {
  termsPath: string;
  privacyPath: string;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <FormField
      control={form.control}
      name="acceptTerms"
      render={({ field: formField, fieldState }) => (
        <FormItem className="space-y-2">
          <Div className="flex flex-col gap-1">
            <Div className="flex items-start gap-3">
              <FormControl>
                <Checkbox
                  ref={formField.ref}
                  id={formField.name}
                  name={formField.name}
                  checked={formField.value}
                  onCheckedChange={(checked) => formField.onChange(checked)}
                  className="mt-0.5 aria-[invalid=true]:border-destructive data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
              </FormControl>
              <Label
                htmlFor={formField.name}
                className="flex cursor-pointer flex-col gap-0.5 text-sm font-medium leading-snug"
              >
                {/* Required marker, same as the asterisk on the text
                        fields: users submitted without seeing this box was
                        mandatory (prod error log 2026-11-29). */}
                <Span className="flex items-center gap-1.5">
                  <Span>{t("fields.acceptTerms.label")}</Span>
                  <Span className="text-info font-bold">*</Span>
                </Span>
                <Span className="text-xs font-normal text-muted-foreground">
                  {t("fields.acceptTerms.descriptionPrefix")}{" "}
                  <LegalLink path={termsPath}>
                    {t("fields.acceptTerms.termsLink")}
                  </LegalLink>{" "}
                  {t("fields.acceptTerms.descriptionAnd")}{" "}
                  <LegalLink path={privacyPath}>
                    {t("fields.acceptTerms.conditionsLink")}
                  </LegalLink>
                  {t("fields.acceptTerms.descriptionSuffix")}
                </Span>
              </Label>
            </Div>
          </Div>
          {fieldState.error && (
            <Div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              <FormMessage t={t} />
            </Div>
          )}
        </FormItem>
      )}
    />
  );
}
