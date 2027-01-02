import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import type { Screen } from "./app-facts";
import { COMPANY_JOBS, JOB_APPS } from "./sample-company/jobs";
import { Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";
import { StageTabs } from "./stage-tabs";
import { TryButton } from "./try-button";

/** One customer on his way through the program. */
const STEPS = [
  ["quote", "quotes"],
  ["order", "salesOrders"],
  ["invoice", "invoices"],
  ["bank", "bank"],
] as const satisfies readonly (readonly [string, Screen])[];

/** From the quote to the money: four screens, one customer, typed once. */
export function OneJob({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const app = apps.find(({ key }) => key === JOB_APPS.quoteToInvoice);
  return (
    <>
      <Div className="mb-8 flex flex-col items-center text-center xl:mb-14">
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
        steps={STEPS.map(([step, screen]) => ({
          title: t(`job.steps.${step}`),
          screen,
        }))}
      />
      {app && COMPANY_JOBS.trade.includes("quoteToInvoice") && (
        <TryButton
          locale={locale}
          app={app}
          start={{ job: "quoteToInvoice" }}
          label={t("job.open")}
        />
      )}
    </>
  );
}
