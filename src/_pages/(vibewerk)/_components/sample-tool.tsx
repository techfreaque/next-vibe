"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { H3, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { EndpointFormValues } from "next-vibe/unified-ui/_shared/react-types";
import { createFormResolver } from "next-vibe/unified-ui/hooks/form-resolver";
import { NavigationStackProvider } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointRenderer } from "next-vibe/unified-ui/renderers/web/EndpointRenderer";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX } from "react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";

import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";

import { scopedTranslation } from "../i18n";
import type { Field } from "./fields";
import { sampleTools, Severity } from "./sample-tools";
import { type SampleCalendar, sampleCalendar } from "./samples/calendar";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";
import { samplePlace } from "./samples/place";

/** How many fields of a form the AI has built so far. The last one it asks for. */
export type ShownFields = 0 | 1 | 2 | 3 | 4;

const HIDES: Record<ShownFields, string> = {
  0: "[&_.sample-fields>*]:hidden",
  1: "[&_.sample-fields>*:nth-child(n+2)]:hidden",
  2: "[&_.sample-fields>*:nth-child(n+3)]:hidden",
  3: "[&_.sample-fields>*:nth-child(n+4)]:hidden",
  4: "",
};

interface Entry {
  title: string;
  facts: readonly string[];
}

/** A tool as the app draws it: its entries and its form. Nothing leaves the page. */
function Tool<TEndpoint extends CreateApiEndpointAny>({
  locale,
  endpoint,
  listTitle,
  entries,
  draft,
  empty,
  describe,
  shown,
}: {
  locale: CountryLanguage;
  endpoint: TEndpoint;
  listTitle: string;
  /** What is in the list before the visitor adds something. */
  entries: readonly EndpointFormValues<TEndpoint>[];
  /** What stands in the form at first, and what is left after saving. */
  draft: EndpointFormValues<TEndpoint>;
  empty: EndpointFormValues<TEndpoint>;
  describe: (values: EndpointFormValues<TEndpoint>) => Entry;
  shown: ShownFields;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [added, setAdded] = useState<EndpointFormValues<TEndpoint>[]>([]);
  const form = useForm<EndpointFormValues<TEndpoint>>({
    resolver: createFormResolver(endpoint, locale),
    // A field the visitor does not want keeps its first value, or it would
    // refuse the form without being seen.
    values: added.length === 0 || shown < 4 ? draft : empty,
  });
  const refused = Object.keys(form.formState.errors).length > 0;
  return (
    <Div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* On a phone the form says enough, until there is an own entry. */}
      <Div
        className={cn(
          "border-border p-5 max-lg:order-last max-lg:border-t sm:p-6 lg:border-r",
          added.length === 0 && "max-sm:hidden",
        )}
      >
        <H3 className="mb-4 text-lg font-semibold tracking-tight">
          {listTitle}
        </H3>
        <Div
          aria-live="polite"
          className="flex flex-col gap-2 max-sm:[&>*:nth-child(n+3)]:hidden"
        >
          {[...added, ...entries].slice(0, 3).map((values, position) => {
            const { title, facts } = describe(values);
            return (
              <ListItem
                key={added.length - position}
                title={title}
                subtitle={(shown < 4 ? facts.slice(0, -1) : facts).join(" · ")}
                wrapSubtitle
              />
            );
          })}
        </Div>
      </Div>
      <Div
        className={cn(
          "p-5 sm:p-6",
          HIDES[shown],
          // Two fields say enough on a phone. An emptied form needs them all.
          !(shown === 4 && added.length > 0) &&
            "max-sm:[&_.sample-fields>*:nth-child(3)]:hidden",
        )}
      >
        <H3 className="mb-4 text-lg font-semibold tracking-tight">
          {endpoint.scopedTranslation.scopedT(locale).t(endpoint.title)}
        </H3>
        <NavigationStackProvider>
          <EndpointRenderer
            endpoint={endpoint}
            locale={locale}
            form={form}
            onSubmit={(values) => setAdded((before) => [values, ...before])}
            response={undefined}
            logger={logger}
            user={STORY_DEMO_VISITOR}
            platform={Platform.NEXT_PAGE}
          />
        </NavigationStackProvider>
        <P aria-live="polite" className="mt-3 text-sm text-muted-foreground">
          {!refused && t(added.length > 0 ? "tools.added" : "tools.note")}
        </P>
      </Div>
    </Div>
  );
}

const TOOL_OF_FIELD = {
  trade: sampleTools.siteReport,
  townHall: sampleTools.keys,
  office: sampleTools.matter,
  security: sampleTools.weakness,
} as const satisfies Record<Field, CreateApiEndpointAny>;

/** Name and icon of the app that answers the sentence of a field. */
export function sampleToolOf(
  locale: CountryLanguage,
  field: Field,
): { name: string; icon: IconKey } {
  const { title, icon } = TOOL_OF_FIELD[field];
  return { name: scopedTranslation.scopedT(locale).t(title), icon };
}

const neverChanges = (): (() => void) => () => undefined;

/** Undefined in the stored page: only the browser knows which day it is. */
function useVisitorCalendar(): SampleCalendar | undefined {
  const inBrowser = useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
  return useMemo(() => (inBrowser ? sampleCalendar() : undefined), [inBrowser]);
}

/** The tool that answers the sentence of a field. */
export function SampleTool({
  locale,
  field,
  shown,
}: {
  locale: CountryLanguage;
  field: Field;
  shown: ShownFields;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: samplesT } = samplesTranslation.scopedT(locale);
  const inWords = new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const money = new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: samplePlace(locale).currency,
    maximumFractionDigits: 0,
  });
  const date = (value: string): string =>
    value && inWords.format(new Date(value));
  const calendar = useVisitorCalendar();
  const day = (offset: number): string => calendar?.day(offset) ?? "";
  switch (field) {
    case "townHall":
      return (
        <Tool
          locale={locale}
          shown={shown}
          endpoint={sampleTools.keys}
          listTitle={t("tools.keys.list")}
          draft={{
            key: t("tools.keys.sample.key"),
            holder: t("tools.keys.sample.holder"),
            back: day(11),
            deposit: 20,
          }}
          empty={{ key: "", holder: "", back: "", deposit: 0 }}
          entries={[
            {
              key: t("tools.keys.entries.first.key"),
              holder: samplesT("names.koller"),
              back: day(4),
              deposit: 10,
            },
            {
              key: t("tools.keys.entries.second.key"),
              holder: t("tools.keys.entries.second.holder"),
              back: day(7),
              deposit: 50,
            },
          ]}
          describe={({ key, holder, back, deposit }) => ({
            title: key,
            facts: [
              holder,
              t("tools.keys.until", { date: date(back) }),
              t("tools.keys.paid", { amount: money.format(deposit) }),
            ],
          })}
        />
      );
    case "trade":
      return (
        <Tool
          locale={locale}
          shown={shown}
          endpoint={sampleTools.siteReport}
          listTitle={t("tools.siteReport.list")}
          draft={{
            site: t("tools.siteReport.sample.site"),
            hours: 3,
            material: t("tools.siteReport.sample.material"),
            open: t("tools.siteReport.sample.open"),
          }}
          empty={{ site: "", hours: 0, material: "", open: "" }}
          entries={[
            {
              site: t("tools.siteReport.entries.first.site"),
              hours: 6,
              material: t("tools.siteReport.entries.first.material"),
              open: t("tools.siteReport.entries.first.open"),
            },
            {
              site: t("tools.siteReport.entries.second.site"),
              hours: 4,
              material: t("tools.siteReport.entries.second.material"),
              open: t("tools.siteReport.entries.second.open"),
            },
          ]}
          describe={({ site, hours, material, open }) => ({
            title: site,
            facts: [
              t("tools.siteReport.worked", { hours }),
              material,
              t("tools.siteReport.missing", { what: open }),
            ],
          })}
        />
      );
    case "office":
      return (
        <Tool
          locale={locale}
          shown={shown}
          endpoint={sampleTools.matter}
          listTitle={t("tools.matter.list")}
          draft={{
            client: samplesT("names.lindner"),
            opponent: samplesT("names.tyres"),
            area: t("tools.matter.sample.area"),
            limitation: calendar?.yearsAgo(-1, "12-31") ?? "",
          }}
          empty={{ client: "", opponent: "", area: "", limitation: "" }}
          entries={[
            {
              client: samplesT("names.huber"),
              opponent: samplesT("names.builder"),
              area: t("tools.matter.entries.first.area"),
              limitation: day(77),
            },
            {
              client: samplesT("names.berger"),
              opponent: samplesT("names.landlord"),
              area: t("tools.matter.entries.second.area"),
              limitation: calendar?.monthEnd(5) ?? "",
            },
          ]}
          describe={({ client, opponent, area, limitation }) => ({
            title: client,
            facts: [
              t("tools.matter.against", { name: opponent }),
              area,
              t("tools.matter.expires", { date: date(limitation) }),
            ],
          })}
        />
      );
    case "security":
      return (
        <Tool
          locale={locale}
          shown={shown}
          endpoint={sampleTools.weakness}
          listTitle={t("tools.weakness.list")}
          draft={{
            system: t("tools.weakness.sample.system"),
            severity: Severity.HIGH,
            what: t("tools.weakness.sample.what"),
            due: day(7),
          }}
          empty={{ system: "", severity: Severity.MEDIUM, what: "", due: "" }}
          entries={[
            {
              system: t("tools.weakness.entries.first.system"),
              severity: Severity.HIGH,
              what: t("tools.weakness.entries.first.what"),
              // The day its task is due on the same page.
              due: day(4),
            },
            {
              system: t("tools.weakness.entries.second.system"),
              severity: Severity.MEDIUM,
              what: t("tools.weakness.entries.second.what"),
              due: day(18),
            },
          ]}
          describe={({ system, severity, what, due }) => ({
            title: what,
            facts: [
              system,
              t(severity),
              t("tools.weakness.until", { date: date(due) }),
            ],
          })}
        />
      );
  }
}
