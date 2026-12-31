"use client";

/**
 * A question whose answers are for adults. Numbers and names are open; the
 * text comes from the server once this reader has agreed to the 18+ terms.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useState } from "react";

import { useUncensoredConsent } from "../../../models/uncensored-consent/hooks";
import { UncensoredConsentDialog } from "../../../models/uncensored-consent/widget/consent-dialog";
import { scopedTranslation } from "../../i18n";
import type { QuestionSummary } from "../definition";
import definition, { type QuestionAnswersResponseOutput } from "./definition";
import { QuestionAnswersView } from "./view";

export function AdultAnswers({
  data,
  more,
  locale,
  user,
}: {
  /** The locked state, as everybody may see it. */
  data: QuestionAnswersResponseOutput;
  more: readonly QuestionSummary[];
  locale: CountryLanguage;
  user: JwtPayloadType;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The server knows whether this reader agreed before.
  const answers = useApiQuery({
    endpoint: definition.GET,
    urlPathParams: { slug: data.summary.slug },
    logger,
    user,
    options: {},
  });
  const consent = useUncensoredConsent(user, logger, false);
  const agree = async (): Promise<void> => {
    const result = await consent.agree();
    if (result.success) {
      setOpen(false);
      setError(null);
      await answers.refetch();
    } else {
      setError(result.message);
    }
  };
  return (
    <>
      <QuestionAnswersView
        data={answers.data && !answers.data.locked ? answers.data : data}
        more={more}
        locale={locale}
        gate={
          <Div
            className="mt-8 rounded-xl border border-border bg-card p-4 md:p-6"
            data-testid="refused-adult-gate"
          >
            <P className="text-base font-semibold">
              {t("answers.view.adultTitle")}
            </P>
            <P className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t("answers.view.adultBody")}
            </P>
            <Button
              type="button"
              className="mt-4 h-11 w-full sm:w-auto"
              // A click before the page works would be lost.
              disabled={!answers.data && !answers.error}
              onClick={(): void => setOpen(true)}
            >
              {t("answers.view.adultShow")}
            </Button>
          </Div>
        }
      />
      <UncensoredConsentDialog
        open={open}
        locale={locale}
        modelName={null}
        isSaving={consent.isSaving}
        error={error}
        cancelLabel={t("answers.view.adultBack")}
        onAgree={(): void => {
          void agree();
        }}
        onPickAnother={(): void => setOpen(false)}
        onDismiss={(): void => setOpen(false)}
      />
    </>
  );
}
