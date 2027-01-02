"use client";

import { hasPage } from "next-vibe/core/site/has-page";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { H2, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import type { SettingsPageData } from "@/_pages/(account)/user/(account)/settings/page";
import { useLogout } from "@/user/private/logout/hooks";
import passwordDefinition from "@/user/private/me/password/definition";

import { scopedTranslation } from "../../../cloud/i18n";
import mineDefinition from "../../../cloud/mine/definition";
import { ORDER_PATH } from "../../../offer";

const HEADING = "border-none pb-0 text-xl font-semibold";

/**
 * The own instance, where the site takes orders, and the sign-in. The full profile of the platform is about
 * chat and credits, which this site does not sell.
 */
export function ProfilePageClient({
  locale,
  user,
  platform,
  initialProfile,
}: SettingsPageData): JSX.Element {
  const logger = useLogger();
  const logout = useLogout(logger, user);
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex max-w-3xl flex-col gap-12">
      {hasPage(ORDER_PATH) && (
        <Section className="flex flex-col gap-4">
          <H2 className={HEADING}>{t("mine.title")}</H2>
          <EndpointsPage
            endpoint={{ GET: mineDefinition.GET }}
            locale={locale}
            user={user}
            logger={logger}
            platform={platform}
          />
        </Section>
      )}
      <Section className="flex flex-col gap-4">
        <H2 className={HEADING}>{t("account.signIn")}</H2>
        <Div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-5">
          <P className="m-0 break-all">
            {t("account.signedInAs", { email: initialProfile?.email ?? "" })}
          </P>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={logout}
          >
            {t("account.signOut")}
          </Button>
        </Div>
        {/* The form brings its own page margin: take it back. */}
        <Div className="-m-4">
          <EndpointsPage
            endpoint={passwordDefinition}
            locale={locale}
            user={user}
            logger={logger}
            platform={platform}
          />
        </Div>
        <P className="m-0 text-sm text-muted-foreground">
          {t("account.remove")}
        </P>
      </Section>
    </Div>
  );
}
