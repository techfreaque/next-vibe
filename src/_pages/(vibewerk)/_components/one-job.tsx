"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { lazy, Suspense, useState } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation } from "../i18n";
import type { Screen } from "./app-facts";
import type { SaleStep } from "./one-sale";
import { Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";
import { StageTabs } from "./stage-tabs";

// They read the records of the sample company, which load with the screens.
const SaleLine = lazy(() =>
  import("./one-sale").then((file) => ({ default: file.SaleLine })),
);
const SaleAction = lazy(() =>
  import("./one-sale").then((file) => ({ default: file.SaleAction })),
);

/** One customer on his way through the program. */
const STEPS = [
  ["quote", "quotes"],
  ["order", "salesOrders"],
  ["invoice", "invoices"],
  ["bank", "bank"],
] as const satisfies readonly (readonly [SaleStep, Screen])[];

/** They take their place before they are loaded. */
const LINE_PLACE = "min-h-12 sm:min-h-14 rounded-none border-0 bg-transparent";
const ACTION_PLACE =
  "mt-7 min-h-14 rounded-none border-0 bg-transparent xl:mt-10";

/** From the quote to the money: four screens, one customer, typed once. */
export function OneJob({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [step, setStep] = useState<SaleStep>("quote");
  return (
    <>
      <Div className="mb-6 flex flex-col items-center text-center xl:mb-14">
        <Headline size="page" className="max-sm:text-4xl">
          {t("job.title")}
        </Headline>
        <Lead className="mt-4 max-w-[50rem] xl:mt-6 xl:text-2xl xl:leading-normal">
          {t("job.text")}
        </Lead>
      </Div>
      <StageTabs
        locale={locale}
        apps={apps}
        label={t("job.label")}
        sale
        steps={STEPS.map(([key, screen]) => ({
          title: t(`job.steps.${key}`),
          screen,
        }))}
        open={STEPS.findIndex(([key]) => key === step)}
        onOpen={(index) => setStep(STEPS[index]?.[0] ?? "quote")}
      >
        <DeferredVisual placeholderClassName={LINE_PLACE}>
          <Suspense fallback={<Div className={LINE_PLACE} />}>
            <SaleLine locale={locale} step={step} />
          </Suspense>
        </DeferredVisual>
      </StageTabs>
      <DeferredVisual placeholderClassName={ACTION_PLACE}>
        <Suspense fallback={<Div className={ACTION_PLACE} />}>
          <SaleAction
            locale={locale}
            apps={apps}
            step={step}
            onBilled={() => setStep("invoice")}
          />
        </Suspense>
      </DeferredVisual>
    </>
  );
}
