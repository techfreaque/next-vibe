"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { DemoContext } from "@/_pages/(unbottled)/story/_components/demo-context";
import taskList from "@/projects/task/list/definition";
import { TaskListWidget } from "@/projects/task/list/widget";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { JobsChatSample, ScheduleChatSample } from "./sample-chat";
import { openJobs } from "./sample-data";
import { SampleTabs } from "./sample-tabs";

const PLACES = ["browser", "chat", "schedule", "interface"] as const;
type Place = (typeof PLACES)[number];

function PlaceSample({
  locale,
  place,
}: {
  locale: CountryLanguage;
  place: Place;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  if (place === "browser") {
    return (
      <DemoContext endpoint={taskList.GET} data={openJobs(t)} locale={locale}>
        <TaskListWidget />
      </DemoContext>
    );
  }
  if (place === "chat") {
    return <JobsChatSample locale={locale} />;
  }
  if (place === "schedule") {
    return <ScheduleChatSample locale={locale} />;
  }
  const call = `curl https://${site.domain}/api/${locale}/${taskList.GET.path.join("/")} \\
  -H "Authorization: Bearer $TOKEN"`;
  return (
    <Div className="p-5 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap">
      {call}
    </Div>
  );
}

/** Where the same tool runs besides the browser. */
export function ToolPlaces({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SampleTabs
      label={t("places.title")}
      className="grid-cols-2 md:grid-cols-4"
      tabs={PLACES.map((place) => ({
        id: place,
        name: t(`places.tabs.${place}`),
        content: (
          <>
            <P className="mb-4 text-base text-muted-foreground">
              {t(`places.notes.${place}`)}
            </P>
            <Div className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
              <PlaceSample locale={locale} place={place} />
            </Div>
          </>
        ),
      }))}
    />
  );
}
