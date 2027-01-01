import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { VibeMode } from "next-vibe/env/env-util";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { StartChatLink } from "../start-chat-link";

interface AuthButtonsProps {
  locale: CountryLanguage;
}

export function AuthButtons({ locale }: AuthButtonsProps): JSX.Element {
  if (envClient.NEXT_PUBLIC_VIBE_MODE === VibeMode.AGENT) {
    return <></>;
  }

  const { t } = scopedTranslation.scopedT(locale);
  // A phone header holds about 18 letters from 375px on, longer ones from 420px.
  const longLabel = t("nav.startChatting");
  const longFrom375 = longLabel.length <= 18;

  return (
    <Div className="flex items-center gap-2">
      <Button
        variant="ghost"
        asChild
        size="sm"
        className="hidden h-9 sm:inline-flex"
      >
        <Link href={`/${locale}/user/login`}>{t("nav.user.login")}</Link>
      </Button>
      {/* Chatting needs no account - the primary action is the product itself */}
      <Button asChild size="sm" className="h-10 px-2.5 sm:h-9 sm:px-3.5">
        <StartChatLink href={`/${locale}/threads/incognito/new`}>
          <Span
            className={
              longFrom375 ? "min-[375px]:hidden" : "min-[420px]:hidden"
            }
          >
            {t("nav.startChattingShort")}
          </Span>
          <Span
            className={cn(
              "hidden",
              longFrom375 ? "min-[375px]:inline" : "min-[420px]:inline",
            )}
          >
            {longLabel}
          </Span>
        </StartChatLink>
      </Button>
    </Div>
  );
}
