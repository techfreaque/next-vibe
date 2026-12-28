"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Container } from "next-vibe/ui/components/container";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { ExternalLink } from "next-vibe/ui/components/link";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import type { JSX } from "react";
import { useCallback, useEffect, useRef } from "react";

import { useCheckoutRefresh } from "@/subscription/use-checkout-refresh";

import { PaymentStatus } from "../../../enum";
import { scopedTranslation } from "../i18n";
import type { WhopLocalCheckoutState } from "./state";
import { whopSandboxCheckoutUrl } from "./urls";

export function WhopLocalCheckoutWait({
  checkout,
  locale,
}: {
  checkout: WhopLocalCheckoutState;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const router = useRouter();
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);
  const read = useCallback(
    (): Promise<void> => Promise.resolve(routerRef.current.refresh()),
    [],
  );
  const closed =
    checkout.status === PaymentStatus.EXPIRED ||
    checkout.status === PaymentStatus.REFUNDED ||
    checkout.status === PaymentStatus.CANCELED;
  const failed = checkout.status === PaymentStatus.FAILED;
  useCheckoutRefresh(closed ? undefined : read, 2_000, undefined, {
    pollWhenHidden: true,
  });
  return (
    <Container className="max-w-2xl px-0 py-4 sm:px-2 sm:py-8">
      <Alert
        variant={closed || failed ? "warning" : "default"}
        icon={closed || failed ? undefined : Loader2}
      >
        <AlertTitle>
          {t(
            closed
              ? "localCheckout.closed"
              : failed
                ? "localCheckout.failed"
                : "localCheckout.waiting",
          )}
        </AlertTitle>
        <AlertDescription>
          {!closed && (
            <>
              {t("localCheckout.description")}{" "}
              <ExternalLink href={whopSandboxCheckoutUrl(checkout.id)}>
                {t("localCheckout.open")}
              </ExternalLink>
            </>
          )}
        </AlertDescription>
      </Alert>
    </Container>
  );
}
