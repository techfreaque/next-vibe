"use client";

/** The one look of an error on the credits pages: right above its button. */

import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useRefusalLine } from "next-vibe/unified-ui/_shared/refusal-line";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetResponse,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { getRootFormErrorMessage } from "next-vibe/unified-ui/widgets/interactive/form-alert/root-error";
import type { JSX } from "react";

export function PageError({
  message,
  className,
}: {
  message: string;
  className?: string;
}): JSX.Element {
  return (
    <Div
      role="alert"
      data-testid="page-error"
      className={cn(
        "flex items-start gap-2 text-[15px] leading-normal text-destructive",
        className,
      )}
    >
      <AlertCircle className="mt-[3px] h-4 w-4 shrink-0" />
      <Span className="min-w-0 break-words">{message}</Span>
    </Div>
  );
}

/** The same for what the form around it answered. */
export function PageFormError({
  className,
}: {
  className?: string;
}): JSX.Element | null {
  const response = useWidgetResponse();
  const form = useWidgetForm();
  const locale = useWidgetLocale();
  const message =
    getRootFormErrorMessage(form?.formState.errors, locale) ??
    (response?.success === false ? response.message : null);
  useRefusalLine(Boolean(message));
  return message ? <PageError message={message} className={className} /> : null;
}
