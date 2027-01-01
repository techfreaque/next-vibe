"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX, ReactNode, RefObject } from "react";
import { useEffect, useRef, useState } from "react";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { Window } from "./app-window";
import { useChosenField } from "./chosen-field";
import { type Field, FIELDS } from "./fields";
import { SampleTool, sampleToolOf } from "./sample-tool";

/** The visitor picks a field: its sentence becomes an app before their eyes. */
export function YoursByField({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const { field: chosen, choose } = useChosenField();
  // The story plays for who scrolls by. Who picks a field wants the result.
  const [picked, setPicked] = useState(false);
  return (
    <Tabs
      value={chosen}
      onValueChange={(id) => {
        const next = FIELDS.find((field) => field === id);
        if (next) {
          setPicked(true);
          choose(next);
        }
      }}
    >
      <TabsList
        aria-label={t("yours.pick")}
        className="mb-8 flex h-auto w-full flex-wrap justify-start gap-2 rounded-none border-0 bg-transparent p-0 xl:mb-12"
      >
        {FIELDS.map((field) => (
          <TabsTrigger
            key={field}
            value={field}
            className="min-h-11 rounded-full border border-[var(--site-ground-line)] px-5 text-base font-medium text-white hover:bg-white/10 data-[state=active]:border-white data-[state=active]:bg-white data-[state=active]:text-[#191b1c] data-[state=active]:shadow-none"
          >
            {industriesT(`items.${field}.name`)}
          </TabsTrigger>
        ))}
      </TabsList>
      {FIELDS.map((field) => (
        <TabsContent key={field} value={field} className="mt-0">
          <SentenceToApp locale={locale} field={field} still={picked} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

const TYPING_MS = 28;
const PAUSE_MS = 650;

/** Steps after the typed sentence: question back, reply, app. */
const LAST_STEP = 3;

/**
 * The sentence, the question back and the finished app. It plays once when it
 * comes into view. Without movement, and before the script runs, all is there.
 */
export function SentenceToApp({
  locale,
  field,
  still = false,
}: {
  locale: CountryLanguage;
  field: Field;
  /** Shows the end at once. */
  still?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const sentence: string = industriesT(`items.${field}.sentence`);
  const { ref, typed, step } = useStory(sentence.length, still);
  const tool = sampleToolOf(locale, field);
  return (
    <Div
      ref={ref}
      className="grid items-start gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <Div className="flex flex-col gap-6">
        <Turn label={t("yours.say")} mine shown>
          <Span className="sr-only">{sentence}</Span>
          <Span aria-hidden={true}>
            {sentence.slice(0, typed)}
            <Span className="opacity-0">{sentence.slice(typed)}</Span>
          </Span>
        </Turn>
        <Turn label={t("yours.asksBack")} shown={step >= 1}>
          {industriesT(`items.${field}.question`)}
        </Turn>
        <Turn label={t("yours.say")} mine small shown={step >= 2}>
          {industriesT(`items.${field}.reply`)}
        </Turn>
      </Div>
      <Div
        className={cn(
          "min-w-0 transition-[opacity,transform] duration-500 motion-reduce:transition-none",
          step < LAST_STEP && "translate-y-6 opacity-0",
        )}
      >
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
      </Div>
    </Div>
  );
}

function Turn({
  label,
  mine = false,
  small = false,
  shown,
  children,
}: {
  label: string;
  /** Said by the visitor: yellow. */
  mine?: boolean;
  small?: boolean;
  shown: boolean;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "max-w-[34rem] transition-opacity duration-300 motion-reduce:transition-none",
        mine ? "self-start" : "self-end",
        !shown && "opacity-0",
      )}
    >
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

/**
 * How much of the story shows. It follows the clock and not the number of
 * ticks: a tab in the background, where timers are slow, still gets to the end.
 */
function useStory(
  length: number,
  still: boolean,
): {
  ref: RefObject<DivRefObject | null>;
  typed: number;
  step: number;
} {
  const ref = useRef<DivRefObject>(null);
  const typing = length * TYPING_MS;
  const end = typing + LAST_STEP * PAUSE_MS;
  const [startedAt, setStartedAt] = useState<number>();
  const [elapsed, setElapsed] = useState(end);

  useEffect(() => {
    const node = ref.current;
    if (
      still ||
      !(node instanceof Element) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) {
        observer.disconnect();
        setElapsed(0);
        setStartedAt(Date.now());
      }
    });
    observer.observe(node);
    return (): void => observer.disconnect();
  }, [still]);

  useEffect(() => {
    if (startedAt === undefined) {
      return undefined;
    }
    const ticks = setInterval(() => {
      const now = Math.min(Date.now() - startedAt, end);
      setElapsed(now);
      if (now === end) {
        clearInterval(ticks);
      }
    }, TYPING_MS);
    return (): void => clearInterval(ticks);
  }, [startedAt, end]);

  return {
    ref,
    typed: Math.min(length, Math.floor(elapsed / TYPING_MS)),
    step: Math.max(0, Math.floor((elapsed - typing) / PAUSE_MS)),
  };
}
