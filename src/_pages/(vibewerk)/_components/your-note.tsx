"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useReducedMotion } from "next-vibe/ui/hooks/use-reduced-motion";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { formatPrice, INDUSTRIES_PATH, prices } from "../offer";
import { Window } from "./app-window";
import { openEnquiry } from "./enquiry-draft";
import { type Example, FIELD_FACTS, FIELDS, START_EXAMPLES } from "./fields";
import { CONTACT_ID } from "./frame";
import { SampleTool, sampleToolOf, type ShownFields } from "./sample-tool";
import { BUTTON, Headline, Lead } from "./section";

/** One phrase becomes one field after the other. */
const BUILD_MS = 380;

const NEXT: Record<ShownFields, ShownFields> = { 0: 1, 1: 2, 2: 3, 3: 3, 4: 4 };

/**
 * The yellow note: a sentence as somebody says it, each part of it a field of
 * the app, one question back, and the finished form to fill in.
 */
export function YourNote({
  locale,
  only,
}: {
  locale: CountryLanguage;
  /** The one sentence of a page. Without it there is one of each trade. */
  only?: Example;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const still = useReducedMotion();
  const [example, setExample] = useState(only ?? START_EXAMPLES.trade);
  const [shown, setShown] = useState<ShownFields>(3);
  const [wanted, setWanted] = useState<boolean>();
  const tool = sampleToolOf(locale, example);
  const field = only
    ? undefined
    : FIELDS.find((choice) => START_EXAMPLES[choice] === example);

  useEffect(() => {
    if (NEXT[shown] === shown) {
      return undefined;
    }
    const timer = setTimeout(() => setShown(NEXT[shown]), BUILD_MS);
    return (): void => clearTimeout(timer);
  }, [shown]);

  const choose = (next: Example): void => {
    setExample(next);
    setWanted(undefined);
    setShown(still ? 3 : 0);
  };
  const answer = (yes: boolean): void => {
    setWanted(yes);
    setShown(yes ? 4 : 3);
  };

  return (
    <>
      <Div className="flex flex-col items-center text-center">
        <Headline size="page">{t("wish.title")}</Headline>
        <Lead className="mt-4 max-w-[46rem] xl:max-w-none xl:text-xl">
          {t("wish.text")}
        </Lead>
        {!only && (
          <Div className="mt-6 flex flex-wrap justify-center max-sm:-mx-3 gap-1 sm:gap-2 xl:gap-3">
            {FIELDS.map((choice) => (
              <Button
                key={choice}
                variant="ghost"
                aria-pressed={START_EXAMPLES[choice] === example}
                onClick={() => choose(START_EXAMPLES[choice])}
                className={cn(
                  "min-h-12 rounded-full border-2 border-[#191b1c] px-4 text-base font-semibold max-sm:px-2.5 max-sm:text-[0.9rem] text-[#191b1c] hover:bg-[#191b1c]/10 hover:text-[#191b1c] sm:px-6 sm:text-lg",
                  START_EXAMPLES[choice] === example &&
                    "bg-[#191b1c] text-white hover:bg-[#191b1c] hover:text-white",
                )}
              >
                {industriesT(`items.${choice}.name`)}
              </Button>
            ))}
          </Div>
        )}
      </Div>

      <Div className="mt-6 grid items-center gap-x-16 gap-y-5 sm:mt-9 sm:gap-y-8 xl:mt-10 xl:grid-cols-2">
        <Div>
          <P
            aria-live="polite"
            className="text-[1.7rem] leading-[1.3] font-bold tracking-[-0.02em] sm:text-4xl sm:leading-[1.3] xl:text-[2.6rem] xl:leading-[1.28] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]"
          >
            <Phrases
              sentence={t(`wish.examples.${example}.sentence`)}
              built={shown}
            />
          </P>
          <Div className="mt-5 rounded-2xl bg-[var(--site-paper)] p-5 text-[#191b1c] sm:p-6 xl:mt-8">
            <P className="text-base">{t("wish.asks")}</P>
            <P className="mt-1 text-xl leading-snug font-semibold sm:text-2xl">
              {t(`wish.examples.${example}.question`)}
            </P>
            <Div className="mt-4 flex flex-wrap items-center gap-3">
              {([true, false] as const).map((yes) => (
                <Button
                  key={String(yes)}
                  variant="ghost"
                  aria-pressed={wanted === yes}
                  onClick={() => answer(yes)}
                  className={cn(
                    "h-12 min-w-24 border-2 border-[#191b1c] px-6 text-lg font-semibold text-[#191b1c] hover:bg-[#191b1c]/10 hover:text-[#191b1c]",
                    wanted === yes &&
                      "bg-[#191b1c] text-white hover:bg-[#191b1c] hover:text-white",
                  )}
                >
                  {t(yes ? "wish.yes" : "wish.no")}
                </Button>
              ))}
              <P aria-live="polite" className="text-lg">
                {wanted !== undefined && t(wanted ? "wish.added" : "wish.left")}
              </P>
            </Div>
          </Div>
        </Div>
        <Window
          icon={
            <Span className="grid size-6 place-items-center rounded bg-[var(--site-yours)] text-[#191b1c]">
              <Icon icon={tool.icon} className="size-3.5" />
            </Span>
          }
          name={tool.name}
          note={t("wish.sample")}
          className="min-h-[24.5rem] border-transparent xl:min-h-[27rem]"
        >
          <SampleTool
            key={example}
            locale={locale}
            example={example}
            shown={shown}
          />
        </Window>
      </Div>

      <Div className="mt-7 flex flex-col items-center gap-5 text-center xl:mt-12">
        <Button
          asChild
          className={cn(
            BUTTON,
            "bg-[#191b1c] text-white hover:bg-[#191b1c]/90",
          )}
        >
          <Link href={`#${CONTACT_ID}`} onNavigate={openEnquiry}>
            {t("wish.own")}
          </Link>
        </Button>
        {field && (
          <Link
            href={`/${locale}/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`}
            className="inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
          >
            {industriesT(`items.${field}.more`)}
          </Link>
        )}
        <P className="max-w-[46rem] text-lg leading-relaxed text-balance max-sm:hidden">
          {t("wish.how", {
            hours: prices.setupHours,
            price: formatPrice(locale, prices.hour),
          })}
        </P>
      </Div>
    </>
  );
}

/** The sentence with its parts in brackets marked once they are a field. */
function Phrases({
  sentence,
  built,
}: {
  sentence: string;
  built: number;
}): JSX.Element {
  // Split by brackets, every second part is one that becomes a field.
  return (
    <>
      {sentence.split(/[[\]]/u).map((part, index) =>
        index % 2 === 1 ? (
          <Span
            key={part}
            className={cn(
              "box-decoration-clone rounded-md px-2 transition-colors duration-200 motion-reduce:transition-none",
              (index + 1) / 2 <= built
                ? "bg-[#191b1c] text-[var(--site-yours)]"
                : "bg-white/50",
              // Its field is not on the phone.
              index === 5 &&
                "max-sm:bg-transparent max-sm:px-0 max-sm:text-current",
            )}
          >
            {part}
          </Span>
        ) : (
          part
        ),
      )}
    </>
  );
}
