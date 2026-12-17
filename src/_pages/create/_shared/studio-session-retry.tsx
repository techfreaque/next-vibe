"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { scopedTranslation } from "next-vibe/identity/middleware/lead-id/i18n";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { reloadPage } from "next-vibe/ui/lib/location";
import type { JSX } from "react";

export function StudioSessionRetry({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="space-y-3 rounded-2xl border bg-card p-5">
      <P className="m-0">{t("toolsUnavailable.description")}</P>
      <Button type="button" variant="outline" onClick={reloadPage}>
        {t("toolsUnavailable.reload")}
      </Button>
    </Div>
  );
}
