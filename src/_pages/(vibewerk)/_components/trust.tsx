import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { GITHUB_REPO_URL } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";

import { scopedTranslation } from "../i18n";
import { TECHNOLOGY_PATH } from "../offer";
import { site } from "../site";
import { Headline } from "./section";

const PROMISES = ["data", "ask", "leave"] as const;

const LINK =
  "inline-flex min-h-11 items-center text-lg font-semibold text-primary underline underline-offset-4";

/** What a buyer has to believe, and who says so. */
export function Trust({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  return (
    <>
      <Headline size="section">{t("trust.title")}</Headline>
      <Div className="mt-8 grid gap-x-12 gap-y-5 lg:mt-14 lg:grid-cols-3">
        {PROMISES.map((promise) => (
          <Div key={promise}>
            <H3 className="text-xl leading-tight font-semibold sm:text-2xl tracking-tight xl:text-3xl">
              {t(`trust.promises.${promise}.title`)}
            </H3>
            <P className="mt-1.5 text-base leading-relaxed text-pretty sm:text-lg">
              {t(`trust.promises.${promise}.text`)}
            </P>
          </Div>
        ))}
      </Div>
      <Div className="mt-7 grid gap-x-12 gap-y-2 rounded-3xl bg-card p-5 sm:p-9 lg:mt-14 lg:grid-cols-3">
        <H3 className="text-xl leading-tight font-semibold sm:text-2xl tracking-tight xl:text-3xl">
          {t("trust.who.title")}
        </H3>
        <Div className="lg:col-span-2">
          <P className="text-base leading-relaxed text-pretty sm:text-lg">
            {t("trust.who.text", {
              name: site.name,
              place: configT("group.address.city"),
              country: configT("group.address.country"),
            })}
          </P>
          <P className="mt-3 text-base leading-relaxed text-pretty sm:text-lg">
            {t("trust.who.without")}
          </P>
          <Div className="mt-2 flex flex-wrap gap-x-8">
            <Link href={`/${locale}/imprint`} className={LINK}>
              {t("trust.who.imprint")}
            </Link>
            <ExternalLink href={GITHUB_REPO_URL} className={LINK}>
              {t("trust.who.source")}
            </ExternalLink>
            <Link href={`/${locale}/${TECHNOLOGY_PATH}`} className={LINK}>
              {t("trust.who.technology")}
            </Link>
          </Div>
        </Div>
      </Div>
    </>
  );
}
