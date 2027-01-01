/**
 * The values a call runs with that the form of its tool does not show: it has
 * no field for them, the tool cannot read them and the field stays empty, or
 * the tool fills them in where a field was emptied.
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
import { type WidgetData, WidgetDataSchema } from "../core/utils/json";
import type { JwtPayloadType } from "../identity/auth/types";
import type { EndpointLogger } from "../logger/types";
import { extractAllFields } from "../unified-ui/_shared/field-helpers";
import { isEmptyValue } from "./call-input";
import { stillUnread } from "./card-request";
import { scopedTranslation } from "./i18n";
import { RecordName } from "./record-name";
import type { CardRequest } from "./use-card-request";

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

/** Marks the errors set here, so that no other error is ever cleared. */
const UNREAD_ERROR = "unread";
const refusalSchema = z.array(
  z.object({ name: z.string(), message: z.string().nullable() }),
);

/** What the form says about itself after a commit. */
const formReadSchema = z.object({
  shown: z.array(z.string()),
  unread: z.array(z.string()),
  request: z.record(z.string(), WidgetDataSchema),
});

/** Place it after the form: fields sign up with the form while they render. */
export function UnshownValues({
  form,
  card,
  drawn,
  endpoint,
  locale,
  user,
  logger,
}: {
  form: UseFormReturn;
  card: CardRequest;
  /** Whether the form draws the request. If not, only what is unread is said. */
  drawn: boolean;
  endpoint: CreateApiEndpointAny;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): JSX.Element | null {
  // Read again after each commit: a section that opens later adds its fields.
  const snapshot = useSyncExternalStore(
    (changed) => {
      const watching = form.watch(() => changed());
      return (): void => watching.unsubscribe();
    },
    () => {
      const held = form.getValues();
      return JSON.stringify({
        shown: [...form.control._names.mount],
        unread: stillUnread(card.unread, card.initial, held),
        request: card.read(held),
      });
    },
    () => null,
  );
  const read = formReadSchema.parse(
    snapshot === null
      ? { shown: [], unread: [], request: {} }
      : JSON.parse(snapshot),
  );
  const run = card.run(read.request);
  const values = { ...card.sent, ...run.values };
  const names = [
    ...new Set([
      ...(drawn
        ? [
            // A default that is off or empty changes nothing: not worth a line.
            ...unshownNames(run.values, read.shown).filter(
              (name) =>
                card.sent[name] !== undefined || !isEmptyValue(values[name]),
            ),
            ...run.filled,
          ]
        : []),
      ...read.unread,
    ]),
  ];
  const { t } = scopedTranslation.scopedT(locale);
  const noticeText = (name: string): string | null => {
    const notice = read.unread.includes(name) ? card.noticeOf(name) : undefined;
    return notice === undefined
      ? null
      : t(notice === "refused" ? "unreadValue" : "uncheckedValue");
  };
  // A field cannot draw a value it does not know: say so where it stays empty.
  const refusals = JSON.stringify(
    card.unread.map((name) => {
      const value = values[name];
      const text = card.noticeOf(name) === "refused" ? noticeText(name) : null;
      return {
        name,
        message:
          text === null
            ? null
            : (typeof value === "string" && value.length <= 60) ||
                typeof value === "number"
              ? `"${value}": ${text}`
              : text,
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
        const notice = noticeText(name);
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
            {notice !== null && (
              <P
                className={
                  card.noticeOf(name) === "refused"
                    ? "text-sm text-destructive"
                    : "text-sm text-muted-foreground"
                }
              >
                {notice}
              </P>
            )}
          </Div>
        );
      })}
    </Div>
  );
}
