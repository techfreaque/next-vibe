"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { z } from "zod";

import { authPageHref } from "@/user/public/login/callback-url";

import {
  buildCardPaymentAppealLink,
  buildProtectiveRefundAppealPath,
  REFUND_APPEAL_ANCHOR,
  REFUND_APPEAL_CASE_PARAM,
  REFUND_APPEAL_OPEN_PARAM,
} from "./constants";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";

export function RefundAppeals({
  locale,
  user,
  platform,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}): JSX.Element | null {
  const logger = useLogger();
  const query = useSearchParams();
  const refundCase = z.uuid().safeParse(query.get(REFUND_APPEAL_CASE_PARAM));
  const opened = query.get(REFUND_APPEAL_OPEN_PARAM) === "1";
  if (user.isPublic) {
    if (!refundCase.success && !opened) {
      return null;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const callback = refundCase.success
      ? buildProtectiveRefundAppealPath(locale, refundCase.data)
      : buildCardPaymentAppealLink(locale);
    return (
      <Div
        id={REFUND_APPEAL_ANCHOR}
        className="scroll-mt-24 flex flex-col items-start gap-2 p-4"
      >
        <P className="m-0">{t("errors.unauthorized")}</P>
        <Button asChild>
          <Link href={authPageHref(locale, "login", callback)}>
            {t("customer.appeal")}
          </Link>
        </Button>
      </Div>
    );
  }
  return (
    <Div id={REFUND_APPEAL_ANCHOR} className="scroll-mt-24">
      <EndpointsPage
        endpoint={definitions}
        forceMethod="GET"
        endpointOptions={{
          read: { initialState: { page: 1, caseId: refundCase.data } },
        }}
        user={user}
        locale={locale}
        platform={platform}
        logger={logger}
      />
    </Div>
  );
}
