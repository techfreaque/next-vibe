import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Li } from "next-vibe/ui/components/li";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { Headline } from "./section";
import type { SiteApp } from "./site-app";

const STAYS = ["database", "files", "access"] as const;
const LEAVES = ["question", "read"] as const;

const LINE =
  "border-t-2 border-current/20 py-3 text-lg leading-snug sm:text-xl";

/** What runs on the customer's server, and the little that goes to the AI. */
export function ServerDrawing({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,7fr)_auto_minmax(0,4fr)] lg:gap-8">
      <Div className="rounded-3xl bg-[var(--site-paper)] p-6 text-[#191b1c] sm:p-10">
        <Headline size="item">{t("technology.drawing.server")}</Headline>
        <Div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
          {apps.map((app) => (
            <AppTile key={app.key} app={app} />
          ))}
        </Div>
        <Ul className="mt-7 ml-0 list-none">
          {STAYS.map((item) => (
            <Li key={item} className={LINE}>
              {t(`technology.drawing.stays.${item}`)}
            </Li>
          ))}
        </Ul>
      </Div>
      <Div className="flex items-center justify-center gap-3 text-white lg:flex-col">
        <Span className="text-lg font-semibold">
          {t("technology.drawing.asks")}
        </Span>
        <ArrowRight className="size-10 max-lg:rotate-90 xl:size-14" />
      </Div>
      <Div className="rounded-3xl border-2 border-white/50 p-6 text-white sm:p-10">
        <Headline size="item">{t("technology.drawing.provider")}</Headline>
        <P className="mt-5 text-lg">{t("technology.drawing.gets")}</P>
        <Ul className="mt-3 ml-0 list-none">
          {LEAVES.map((item) => (
            <Li key={item} className={LINE}>
              {t(`technology.drawing.leaves.${item}`)}
            </Li>
          ))}
        </Ul>
      </Div>
    </Div>
  );
}
