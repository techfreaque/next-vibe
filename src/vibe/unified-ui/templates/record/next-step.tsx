"use client";

import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX, ReactNode } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { scopedTranslation } from "./i18n";

/** What this record waits for, with the one button that does it. */
export function RecordNextStep({
  locale,
  detail,
  action,
}: {
  locale: CountryLanguage;
  detail?: string;
  action: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      data-record-next-action=""
      className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4"
    >
      <Div className="flex min-w-0 flex-col gap-1">
        <P className="text-xs font-medium text-muted-foreground">
          {t("nextStep")}
        </P>
        {detail && <H3 className="text-sm font-semibold">{detail}</H3>}
      </Div>
      {action}
    </Div>
  );
}
