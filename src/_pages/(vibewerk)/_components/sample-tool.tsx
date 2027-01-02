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
import type { Example } from "./fields";
import { sampleTools, Severity } from "./sample-tools";
import { type SampleCalendar, sampleCalendar } from "./samples/calendar";
import { companyTexts } from "./samples/company-texts";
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

/** Name and icon of the app that answers a sentence. */
export function sampleToolOf(
  locale: CountryLanguage,
  example: Example,
): { name: string; icon: IconKey } {
  const { title, icon } = sampleTools[example];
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

/** The tool that answers a sentence. */
export function SampleTool({
  locale,
  example,
  shown,
}: {
  locale: CountryLanguage;
  example: Example;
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
  switch (example) {
    case "keys":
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
    case "siteReport":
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
    case "calls": {
      const officeT = companyTexts("office", locale);
      return (
        <Tool
          locale={locale}
          shown={shown}
          endpoint={sampleTools.calls}
          listTitle={t("tools.calls.list")}
          draft={{
            caller: samplesT("names.lindner"),
            about: t("tools.calls.sample.about"),
            who: officeT("names.vogt"),
            due: day(1),
          }}
          empty={{ caller: "", about: "", who: "", due: "" }}
          entries={[
            {
              caller: samplesT("names.huber"),
              about: t("tools.calls.entries.first.about"),
              who: officeT("names.lang"),
              due: day(0),
            },
            {
              caller: samplesT("names.berger"),
              about: t("tools.calls.entries.second.about"),
              who: officeT("names.hofer"),
              due: day(1),
            },
          ]}
          describe={({ caller, about, who, due }) => ({
            title: caller,
            facts: [
              about,
              t("tools.calls.returns", { name: who }),
              t("tools.calls.until", { date: date(due) }),
            ],
          })}
        />
      );
    }
    case "snags":
      return (
        <Tool
          locale={locale}
          shown={shown}
          endpoint={sampleTools.snags}
          listTitle={t("tools.snags.list")}
          draft={{
            room: t("tools.snags.sample.room"),
            what: t("tools.snags.sample.what"),
            who: samplesT("names.vogt"),
            due: day(4),
          }}
          empty={{ room: "", what: "", who: "", due: "" }}
          entries={[
            {
              room: t("tools.snags.entries.first.room"),
              what: t("tools.snags.entries.first.what"),
              who: samplesT("names.hofer"),
              due: day(1),
            },
            {
              room: t("tools.snags.entries.second.room"),
              what: t("tools.snags.entries.second.what"),
              who: samplesT("names.aydin"),
              due: day(3),
            },
          ]}
          describe={({ room, what, who, due }) => ({
            title: what,
            facts: [room, who, t("tools.snags.until", { date: date(due) })],
          })}
        />
      );
    case "weakness":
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
