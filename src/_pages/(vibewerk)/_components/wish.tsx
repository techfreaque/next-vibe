"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { prices } from "../offer";
import { Window } from "./app-window";
import { ENQUIRY_MESSAGE_ID } from "./enquiry-form";
import { FIELDS } from "./fields";
import { CONTACT_ID } from "./frame";
import { BUTTON, formatPrice } from "./price-list";
import { SampleTool, sampleToolOf } from "./sample-tool";
import { Headline } from "./section";

/** The cursor waits where the own sentence goes. */
function writeOwn(): void {
  getElementById(CONTACT_ID)?.scrollIntoView({ block: "start" });
  getElementById(ENQUIRY_MESSAGE_ID)?.focus({ preventScroll: true });
}

/** A sentence as somebody says it, and the app the AI makes of it. */
export function Wishes({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  return (
    <Tabs defaultValue={FIELDS[0]}>
      <Div className="flex flex-col gap-x-16 gap-y-5 lg:flex-row lg:items-end lg:justify-between">
        <Headline size="section">{t("wish.title")}</Headline>
        <TabsList
          aria-label={t("wish.label")}
          className="flex h-auto flex-wrap justify-start gap-2 rounded-none border-0 bg-transparent p-0"
        >
          {FIELDS.map((field) => (
            <TabsTrigger
              key={field}
              value={field}
              className="min-h-11 rounded-full border border-[#191b1c]/50 px-3.5 text-base font-medium text-[#191b1c] sm:px-4 hover:bg-[#191b1c]/10 focus-visible:ring-[#191b1c] focus-visible:ring-offset-0 focus-visible:ring-inset data-[state=active]:focus-visible:ring-white data-[state=active]:border-[#191b1c] data-[state=active]:bg-[#191b1c] data-[state=active]:text-white data-[state=active]:shadow-none"
            >
              {industriesT(`items.${field}.name`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Div>
      {FIELDS.map((field) => {
        const tool = sampleToolOf(locale, field);
        return (
          <TabsContent
            key={field}
            value={field}
            className="mt-8 grid items-start gap-x-16 gap-y-8 xl:mt-14 xl:grid-cols-2"
          >
            <Div>
              <P className="text-3xl leading-[1.1] font-bold tracking-[-0.02em] text-balance sm:text-4xl xl:min-h-[4.4em] xl:text-5xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
                {industriesT(`items.${field}.quote`)}
              </P>
              <Button
                asChild
                className={`${BUTTON} mt-6 bg-[#191b1c] text-white hover:bg-[#191b1c]/90 xl:mt-9`}
              >
                <Link href={`#${CONTACT_ID}`} onNavigate={writeOwn}>
                  {t("wish.own")}
                </Link>
              </Button>
              <HowBuilt locale={locale} className="mt-6" />
            </Div>
            <Div className="min-w-0">
              <P className="mb-3 text-base font-semibold">{t("wish.builds")}</P>
              <Window
                icon={
                  <Span className="grid size-6 place-items-center rounded bg-[var(--site-yours)] text-[#191b1c]">
                    <Icon icon={tool.icon} className="size-3.5" />
                  </Span>
                }
                name={tool.name}
                note={t("sample.note")}
                className="border-transparent"
              >
                <SampleTool locale={locale} field={field} />
              </Window>
            </Div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

/** Who builds an app, who checks it, how long it takes and what it costs. */
export function HowBuilt({
  locale,
  className,
}: {
  locale: CountryLanguage;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <P
      className={cn(
        "max-w-[38rem] text-lg leading-relaxed text-pretty",
        className,
      )}
    >
      {t("wish.how", {
        hours: prices.setupHours,
        price: formatPrice(locale, prices.hour),
      })}
    </P>
  );
}
