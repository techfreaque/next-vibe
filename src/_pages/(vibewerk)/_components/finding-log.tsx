"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { TaskActivityLog } from "@/projects/task/shared/activity-log";

import { scopedTranslation as siteTranslation } from "../i18n";
import { scopedTranslation } from "../industries/i18n";
import { AppWindow } from "./app-window";
import { companyTexts } from "./samples/company-texts";
import { sampleFindingLog } from "./samples/finding-log";
import type { SiteApp } from "./site-app";

/** The finding of the page with everything that was done about it. */
export function FindingLog({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: siteT } = siteTranslation.scopedT(locale);
  const app = apps.find(({ key }) => key === "projects");
  return (
    <>
      {app && (
        <AppWindow app={app} note={siteT("sample.note")}>
          <Div className="p-5 sm:p-7">
            <P className="mb-5 text-2xl leading-tight font-semibold tracking-tight">
              {companyTexts("security", locale)("tasks.hall")}
            </P>
            <TaskActivityLog
              locale={locale}
              activities={sampleFindingLog(locale, {
                progress: t("own.security.progress"),
                check: t("own.security.check"),
              })}
            />
          </Div>
        </AppWindow>
      )}
    </>
  );
}
