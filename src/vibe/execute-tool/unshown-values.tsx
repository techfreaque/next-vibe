/**
 * The values of a call that the form of its tool does not show: it has no
 * field for them, or the tool cannot read them and the field stays empty.
 *
 * A person may only approve what they can see.
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Pre } from "next-vibe/ui/components/pre";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import type { CountryLanguage } from "../core/i18n/core/config";
import type { WidgetData } from "../core/utils/json";
import type { JwtPayloadType } from "../identity/auth/types";
import type { EndpointLogger } from "../logger/types";
import { extractAllFields } from "../unified-ui/_shared/field-helpers";
import { scopedTranslation } from "./i18n";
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

/** The unread values nobody has replaced in the form yet. */
export function stillUnread(
  unread: readonly string[],
  initial: Readonly<Record<string, WidgetData>>,
  current: Readonly<Record<string, WidgetData>>,
): string[] {
  return unread.filter(
    (name) => JSON.stringify(current[name]) === JSON.stringify(initial[name]),
  );
}

/** Marks the errors set here, so that no other error is ever cleared. */
const UNREAD_ERROR = "unread";
const refusalSchema = z.array(
  z.object({ name: z.string(), message: z.string().nullable() }),
);

/** Place it after the form: fields sign up with the form while they render. */
export function UnshownValues({
  form,
  values,
  initial,
  unread,
  endpoint,
  locale,
  user,
  logger,
}: {
  form: UseFormReturn;
  /** Everything the call sends. */
  values: Readonly<Record<string, WidgetData>>;
  /** What the form started with. */
  initial: Readonly<Record<string, WidgetData>>;
  /** Names of the values the tool refuses or has no field for. */
  unread: readonly string[];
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
    () => {
      const refused = stillUnread(unread, initial, form.getValues());
      const unshown = unshownNames(values, form.control._names.mount);
      return JSON.stringify([...new Set([...unshown, ...refused])]);
    },
    () => "[]",
  );
  const names = z.array(z.string()).parse(JSON.parse(listed));
  const { t } = scopedTranslation.scopedT(locale);
  // A field cannot draw a value it does not know: say so where it stays empty.
  const refusals = JSON.stringify(
    unread.map((name) => {
      const value = values[name];
      return {
        name,
        message: !names.includes(name)
          ? null
          : (typeof value === "string" && value.length <= 60) ||
              typeof value === "number"
            ? `"${value}": ${t("unreadValue")}`
            : t("unreadValue"),
      };
    }),
  );
  useEffect(() => {
    for (const { name, message } of refusalSchema.parse(JSON.parse(refusals))) {
      if (message !== null) {
        form.setError(name, { type: UNREAD_ERROR, message });
      } else if (form.getFieldState(name).error?.type === UNREAD_ERROR) {
        form.clearErrors(name);
      }
    }
  }, [form, refusals]);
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
              {value instanceof Date ? (
                value.toISOString()
              ) : typeof value !== "string" ? (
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
            {unread.includes(name) && (
              <P className="text-sm text-destructive">{t("unreadValue")}</P>
            )}
          </Div>
        );
      })}
    </Div>
  );
}
