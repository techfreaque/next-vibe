"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { Window } from "./app-window";
import type { Field } from "./fields";
import { SampleTool, sampleToolOf } from "./sample-tool";
import { HowBuilt } from "./wish";

/** The sentence, the question back and the finished app. */
export function SentenceToApp({
  locale,
  field,
}: {
  locale: CountryLanguage;
  field: Field;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const tool = sampleToolOf(locale, field);
  return (
    <Div className="grid items-start gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Div className="flex flex-col gap-6">
        <Turn label={t("yours.say")} mine>
          {industriesT(`items.${field}.sentence`)}
        </Turn>
        <Turn label={t("yours.asksBack")}>
          {industriesT(`items.${field}.question`)}
        </Turn>
        <Turn label={t("yours.say")} mine small>
          {industriesT(`items.${field}.reply`)}
        </Turn>
      </Div>
      <Div className="min-w-0">
        <P className="mb-3 text-sm text-white/75">{t("yours.get")}</P>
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
        <HowBuilt locale={locale} className="mt-7" />
      </Div>
    </Div>
  );
}

function Turn({
  label,
  mine = false,
  small = false,
  children,
}: {
  label: string;
  /** Said by the visitor: yellow. */
  mine?: boolean;
  small?: boolean;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className={cn("max-w-[34rem]", mine ? "self-start" : "self-end")}>
      <P className="mb-2 text-sm text-white/75">{label}</P>
      <P
        className={cn(
          "rounded-2xl px-5 py-4 leading-snug font-medium text-pretty",
          mine
            ? "rounded-bl-sm bg-[var(--site-yours)] text-[#191b1c]"
            : "rounded-br-sm border border-[var(--site-ground-line)] text-white",
          mine && !small ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl",
        )}
      >
        {children}
      </P>
    </Div>
  );
}
