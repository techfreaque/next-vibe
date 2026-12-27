"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { renewGuestIdentity } from "next-vibe/identity/auth/lost-identity";
import { notifyGuestLeadRecovered } from "next-vibe/identity/auth/tab-sync";
import { scopedTranslation } from "next-vibe/identity/middleware/lead-id/i18n";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { reloadPage } from "next-vibe/ui/lib/location";
import { type JSX, useEffect } from "react";

/**
 * Stands in for the form while this visitor has no guest identity: the
 * document went out without one because creating it took too long. The page
 * makes no API call that would notice, so it asks for the identity itself and
 * then loads again in place. The button stays for the case that this fails too.
 */
export function StudioSessionRetry({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  useEffect(() => {
    void renewGuestIdentity(logger).then((answered) => {
      if (answered) {
        notifyGuestLeadRecovered();
      }
      return undefined;
    });
  }, [logger]);
  return (
    <Div className="space-y-3 rounded-2xl border bg-card p-5">
      <P className="m-0">{t("toolsUnavailable.description")}</P>
      <Button type="button" variant="outline" onClick={reloadPage}>
        {t("toolsUnavailable.reload")}
      </Button>
    </Div>
  );
}
