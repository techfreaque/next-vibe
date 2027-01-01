/**
 * The values of a call that the form of its tool has no field for.
 *
 * A person may only approve what they can see, and a form can leave out a
 * value that a model sends.
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Pre } from "next-vibe/ui/components/pre";
import type { JSX } from "react";
import { useSyncExternalStore } from "react";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import type { CountryLanguage } from "../core/i18n/core/config";
import type { WidgetData } from "../core/utils/json";
import type { JwtPayloadType } from "../identity/auth/types";
import type { EndpointLogger } from "../logger/types";
import { extractAllFields } from "../unified-ui/_shared/field-helpers";
import { RecordName } from "./record-name";

/** Names of the values no field of the form stands for, also none inside them. */
export function unshownNames(
  values: Readonly<Record<string, WidgetData>>,
  shown: Iterable<string>,
): string[] {
  const roots = new Set([...shown].map((name) => name.split(".")[0]));
  return Object.entries(values)
    .filter(([name, value]) => value !== undefined && !roots.has(name))
    .map(([name]) => name);
}

/** Place it after the form: fields sign up with the form while they render. */
export function UnshownValues({
  form,
  values,
  endpoint,
  locale,
  user,
  logger,
}: {
  form: UseFormReturn;
  values: Readonly<Record<string, WidgetData>>;
  endpoint: CreateApiEndpointAny;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): JSX.Element | null {
  // Read again after each commit: a section that opens later adds its fields.
  const listed = useSyncExternalStore(
    (changed) => {
      const watching = form.watch(() => changed());
      return (): void => watching.unsubscribe();
    },
    () => JSON.stringify(unshownNames(values, form.control._names.mount)),
    () => "[]",
  );
  const names = z.array(z.string()).parse(JSON.parse(listed));
  if (names.length === 0) {
    return null;
  }
  const scoped = endpoint.scopedTranslation.scopedT(locale);
  const fields = new Map(extractAllFields(endpoint.fields));
  return (
    <Div className="flex flex-col gap-3 px-4" data-testid="tool-unshown-values">
      {names.map((name) => {
        const field = fields.get(name);
        const label = field && "label" in field ? field.label : undefined;
        const value = values[name];
        return (
          <Div key={name} className="flex flex-col gap-2">
            <Label>{typeof label === "string" ? scoped.t(label) : name}</Label>
            <Pre className="rounded-md bg-muted/50 p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {typeof value !== "string" ? (
                JSON.stringify(value, null, 2)
              ) : field && "listEndpoint" in field && field.listEndpoint ? (
                <RecordName
                  id={value}
                  listEndpoint={field.listEndpoint}
                  labelField={field.labelField ?? "name"}
                  user={user}
                  logger={logger}
                />
              ) : (
                value
              )}
            </Pre>
          </Div>
        );
      })}
    </Div>
  );
}
