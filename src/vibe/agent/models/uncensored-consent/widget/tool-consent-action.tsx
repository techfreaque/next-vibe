"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";
import { useState } from "react";

import { useUncensoredConsent } from "../hooks";
import { scopedTranslation } from "../i18n";
import { UncensoredConsentDialog } from "./consent-dialog";

export function ToolConsentAction({
  locale,
  logger,
  user,
}: {
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const consent = useUncensoredConsent(user, logger);
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (consent.consented === null || (consent.consented && !agreed)) {
    return null;
  }

  function dismiss(): void {
    setOpen(false);
    setError(null);
  }

  return (
    <Div
      className="flex flex-col items-start gap-2 border-t border-border/50 bg-card px-3 py-3"
      aria-live="polite"
    >
      {consent.consented ? (
        <P className="m-0 text-sm">{t("tool.saved")}</P>
      ) : (
        <>
          <P className="m-0 text-sm">{t("tool.body")}</P>
          <Button type="button" size="sm" onClick={(): void => setOpen(true)}>
            {t("tool.review")}
          </Button>
          <UncensoredConsentDialog
            open={open}
            locale={locale}
            modelName={null}
            isSaving={consent.isSaving}
            error={error}
            cancelLabel={t("tool.cancel")}
            onDismiss={dismiss}
            onPickAnother={dismiss}
            onAgree={(): void => {
              setError(null);
              void consent.agree().then((result) => {
                if (result.success) {
                  setAgreed(true);
                  dismiss();
                } else {
                  setError(result.message);
                }
                return undefined;
              });
            }}
          />
        </>
      )}
    </Div>
  );
}
