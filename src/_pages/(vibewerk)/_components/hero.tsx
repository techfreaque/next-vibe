"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";
import { lazy, Suspense } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation } from "../i18n";
import { PRICES_PATH } from "../offer";
import { Window } from "./app-window";
import { CONTACT_ID } from "./frame";
import { BUTTON } from "./price-list";
import { Band, Headline, Lead } from "./section";

// The screens of the product stay out of the first script of the page.
const Morning = lazy(() => import("./morning"));

const PLACEHOLDER = "min-h-[34rem] rounded-none border-0";

/** What it is, for whom, what to do next, and the program itself. */
export function Hero({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Band ground="petrol" className="py-10 md:py-14 xl:py-16">
      <Headline size="hero" first>
        {t("hero.title")}
      </Headline>
      <Div className="mt-5 flex flex-col gap-x-16 gap-y-5 lg:flex-row lg:items-end lg:justify-between xl:mt-7">
        <Lead className="text-white/90">{t("hero.text")}</Lead>
        <Div className="flex shrink-0 flex-col gap-x-6 gap-y-1 sm:flex-row-reverse sm:items-center sm:justify-end">
          <Button
            asChild
            className={`${BUTTON} bg-[var(--site-yours)] text-[#191b1c] hover:bg-[var(--site-yours)]/90`}
          >
            <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
          </Button>
          <Link
            href={`/${locale}/${PRICES_PATH}`}
            className="inline-flex min-h-11 items-center text-base underline decoration-white/40 underline-offset-4 hover:decoration-white"
          >
            {t("hero.price")}
          </Link>
        </Div>
      </Div>
      <Window
        icon={<Icon icon="sun" className="size-5 text-primary" />}
        name={t("hero.morning")}
        note={t("sample.note")}
        className="mt-7 border-transparent xl:mt-10"
      >
        <DeferredVisual placeholderClassName={PLACEHOLDER}>
          <Suspense
            fallback={<Div aria-hidden={true} className={PLACEHOLDER} />}
          >
            <Morning locale={locale} />
          </Suspense>
        </DeferredVisual>
      </Window>
    </Band>
  );
}
