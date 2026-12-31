"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import { DeferredVisual } from "@/_pages/story/_components/deferred-visual";
import taskList from "@/projects/task/list/definition";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { JobsChatSample, ScheduleChatSample } from "./sample-chat";
import { SampleTabs } from "./sample-tabs";

const PLACES = ["chat", "schedule", "interface"] as const;
type Place = (typeof PLACES)[number];

/** Where the same tool runs besides the browser. */
export function ToolPlaces({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const call = `curl https://${site.domain}/api/${locale}/${taskList.GET.path.join("/")} \\
  -H "Authorization: Bearer $TOKEN"`;

  const views: Record<Place, ReactNode> = {
    chat: <JobsChatSample locale={locale} />,
    schedule: <ScheduleChatSample locale={locale} />,
    interface: (
      <Div className="p-5 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap">
        {call}
      </Div>
    ),
  };

  return (
    <SampleTabs
      label={t("places.title")}
      className="grid-cols-1 sm:grid-cols-3"
      tabs={PLACES.map((place) => ({
        id: place,
        name: t(`places.tabs.${place}`),
        content: (
          <>
            <P className="mb-4 text-base text-muted-foreground">
              {t(`places.notes.${place}`)}
            </P>
            <Div className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
              <DeferredVisual placeholderClassName="min-h-[17rem]">
                {views[place]}
              </DeferredVisual>
            </Div>
          </>
        ),
      }))}
    />
  );
}
