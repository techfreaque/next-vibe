"use client";

import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { withEndpointSearchParams } from "next-vibe/help-tool/shell/initial-state";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useId } from "react";

export function FirstDayField({
  label,
  error,
  ...props
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  maxLength?: number;
  keyboardType?: "decimal-pad";
  error?: string;
}): JSX.Element {
  const id = useId();
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="min-h-11"
      />
      {error && (
        <P role="alert" id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </P>
      )}
    </Div>
  );
}

export function FirstDayMore({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Details>
      <Summary className="cursor-pointer py-2 text-sm font-medium">
        {label}
      </Summary>
      <Div className="flex flex-wrap gap-2 pt-1">{children}</Div>
    </Details>
  );
}

export function firstDayToolHref(
  locale: CountryLanguage,
  endpoint: CreateApiEndpointAny,
  args?: Record<string, string>,
): string {
  const query = args
    ? withEndpointSearchParams(new URLSearchParams(), args).toString()
    : "";
  return `/${locale}/tools/${endpointToUrlSegment(endpoint)}${query ? `?${query}` : ""}`;
}
