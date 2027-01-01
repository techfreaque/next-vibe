"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useState } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";
import taskList from "@/projects/task/list/definition";

import { scopedTranslation } from "../i18n";
import { site } from "../site";
import { AppWindow } from "./app-window";
import {
  ApprovalSample,
  InvoiceChatSample,
  ScheduleChatSample,
} from "./sample-chat";
import { SAMPLE_COLOURS } from "./sample-colours";
import { Headline } from "./section";
import type { SiteApp } from "./site-app";

const WAYS = ["ask", "chat", "schedule", "interface"] as const;
type Way = (typeof WAYS)[number];

function WaySample({
  locale,
  way,
}: {
  locale: CountryLanguage;
  way: Way;
}): JSX.Element {
  if (way === "ask") {
    return <ApprovalSample locale={locale} />;
  }
  if (way === "chat") {
    return <InvoiceChatSample locale={locale} />;
  }
  if (way === "schedule") {
    return <ScheduleChatSample locale={locale} />;
  }
  return (
    <Div className="p-5 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap sm:text-base">
      {`curl https://${site.domain}/api/${locale}/${taskList.GET.path.join("/")} \\
  -H "Authorization: Bearer $TOKEN"`}
    </Div>
  );
}

/** Four ways to the same apps: approve, ask, on a schedule, from outside. */
export function Talk({
  locale,
  chat,
}: {
  locale: CountryLanguage;
  chat: SiteApp;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [way, setWay] = useState<Way>(WAYS[0]);
  return (
    <Tabs
      value={way}
      onValueChange={(id) => setWay(WAYS.find((item) => item === id) ?? way)}
      className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <Div className="lg:sticky lg:top-28">
        <Headline size="section">{t("talk.title")}</Headline>
        <TabsList
          aria-label={t("talk.label")}
          className="mt-8 flex h-auto w-full flex-wrap justify-start gap-2 rounded-none border-0 bg-transparent p-0"
        >
          {WAYS.map((item) => (
            <TabsTrigger
              key={item}
              value={item}
              className="min-h-11 rounded-full border border-border px-5 text-base font-medium data-[state=active]:border-primary data-[state=active]:bg-[var(--site-ground)] data-[state=active]:text-white data-[state=active]:shadow-none"
            >
              {t(`talk.tabs.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <P
          aria-live="polite"
          className="mt-6 max-w-md text-lg leading-relaxed sm:text-xl"
        >
          {t(`talk.notes.${way}`)}
        </P>
      </Div>
      <AppWindow app={chat} note={t("sample.note")}>
        <Div className={cn(SAMPLE_COLOURS, "min-h-[30rem] bg-card")}>
          {WAYS.map((item) => (
            <TabsContent key={item} value={item} className="mt-0">
              <DeferredVisual placeholderClassName="min-h-[30rem] rounded-none border-0">
                <WaySample locale={locale} way={item} />
              </DeferredVisual>
            </TabsContent>
          ))}
        </Div>
      </AppWindow>
    </Tabs>
  );
}
