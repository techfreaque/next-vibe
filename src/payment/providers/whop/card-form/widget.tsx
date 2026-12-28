"use client";

import { useTheme } from "next-themes";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { H1, P } from "next-vibe/ui/components/typography";
import { assignUrl } from "next-vibe/ui/lib/location";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";

import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { productsRepository } from "@/products/repository-client";
import { formatPlanPrice } from "@/subscription/planned-change-format";

import definitions from "./definition";
import { scopedTranslation } from "./i18n";
import type { CardFormCheckout } from "./repository";
import { paidReturnUrl } from "./urls";
import {
  loadWhopElements,
  type WhopLibrary,
  whopLocale,
  type WhopPayments,
} from "./whop-elements";

const FIELDS_ID = "whop-payment-fields";
const TERMS_ID = "whop-payment-terms";
const PRICE_LINE = {
  month: "perMonth",
  year: "perYear",
  one_time: "once",
} as const;

/**
 * The card payment on our own page. It uses Whop's payment fields and not its
 * whole checkout: that one mails a sign-in code to every buyer Whop already
 * knows, and no option turns it off (sandbox, 2026-12-28). We know the buyer's
 * address, so nobody has to enter or confirm it.
 */
export function CardForm({
  checkout,
  locale,
  user,
  logger,
}: {
  checkout: CardFormCheckout;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tProducts } = productsTranslation.scopedT(locale);
  const { resolvedTheme } = useTheme();
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [complete, setComplete] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const whop = useRef<{ library: WhopLibrary; payments: WhopPayments }>(null);
  const { id, accountId, variantId, returnUrl, sandbox } = checkout;
  const price = formatPlanPrice(checkout.amount, checkout.currency, locale);
  const product = productsRepository.getProduct(
    checkout.productId,
    locale,
    checkout.interval,
  );

  useEffect(() => {
    if (!resolvedTheme) {
      return undefined;
    }
    const visit = new AbortController();
    void loadWhopElements().then((elements) => {
      if (visit.signal.aborted) {
        return undefined;
      }
      if (!elements) {
        logger.warn("Whop payment fields could not be loaded");
        setState("failed");
        return undefined;
      }
      const library = elements({
        ...(sandbox && { environment: "sandbox" as const }),
        locale: whopLocale(locale),
        appearance: {
          theme: {
            appearance: resolvedTheme === "dark" ? "dark" : "light",
            accentColor: "blue",
            grayColor: "slate",
          },
        },
      });
      const payments = library.payments.create({
        accountId,
        plan: variantId,
        returnUrl,
      });
      whop.current = { library, payments };
      visit.signal.addEventListener("abort", () => payments.destroy());
      payments
        .create("payment", {
          onChange: (change) => setComplete(change.complete),
          onReady: () => setState("ready"),
          onError: ({ message, code }) => {
            logger.error("Whop payment fields failed", { message, code });
            setState("failed");
          },
        })
        .mount(`#${FIELDS_ID}`);
      payments.create("branding").mount(`#${TERMS_ID}`);
      return undefined;
    });
    return (): void => {
      visit.abort();
      whop.current = null;
      setComplete(false);
    };
  }, [accountId, variantId, returnUrl, sandbox, locale, logger, resolvedTheme]);

  /** The reason the payment stopped, or null when the buyer is on the way. */
  const attempt = async (): Promise<string | null> => {
    const current = whop.current;
    if (!current) {
      return t("notStarted");
    }
    const { confirmationToken } =
      await current.payments.createConfirmationToken({
        billingDetails: { email: checkout.email },
      });
    const started = await apiClient.mutate(
      definitions.POST,
      logger,
      user,
      { checkoutId: id, confirmationToken },
      undefined,
      locale,
    );
    if (!started.success) {
      return started.message;
    }
    const { paymentId, paid, clientSecret } = started.data;
    const outcome =
      paid || !clientSecret
        ? { status: paid ? "succeeded" : "processing", redirected: false }
        : await current.library.payments.handleNextAction({ clientSecret });
    if (outcome.redirected) {
      return null;
    }
    if (outcome.status === "succeeded" || outcome.status === "processing") {
      assignUrl(paidReturnUrl(returnUrl, paymentId, outcome.status));
      return null;
    }
    return (
      ("lastPaymentError" in outcome && outcome.lastPaymentError?.message) ||
      t("declined")
    );
  };

  const pay = async (): Promise<void> => {
    setPaying(true);
    setError(null);
    const stopped = await attempt().catch(
      (reason: Error & { code?: string }) => {
        // The buyer closed the wallet or bank window: nothing went wrong.
        if (reason.code === "payment_request_cancelled") {
          return "";
        }
        logger.warn("Whop card payment stopped in the browser", {
          code: reason.code,
          message: reason.message,
        });
        return t("notStarted");
      },
    );
    if (stopped !== null) {
      setError(stopped || null);
      setPaying(false);
    }
  };

  return (
    <Div className="flex flex-col gap-6">
      <Div className="flex flex-col gap-2">
        <Link
          href={`/${locale}/subscription/buy`}
          className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back")}
        </Link>
        <H1 className="text-2xl font-semibold lg:text-2xl">{t("title")}</H1>
      </Div>
      <Div className="flex flex-col gap-1 rounded-xl border p-4">
        <P className="font-medium">{tProducts(product.name)}</P>
        <P className="text-sm text-muted-foreground">
          {t(PRICE_LINE[checkout.interval], { price })}
        </P>
        <P className="truncate text-sm text-muted-foreground">
          {checkout.email}
        </P>
      </Div>
      {state === "loading" && (
        <Div
          aria-live="polite"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Loader2 className="h-4 w-4 animate-spin" />
          <P>{t("loading")}</P>
        </Div>
      )}
      {state === "failed" && (
        <Alert variant="warning">
          <AlertTitle>{t("failed")}</AlertTitle>
          <AlertDescription>
            <ExternalLink href={checkout.hostedUrl}>
              {t("openHosted")}
            </ExternalLink>
          </AlertDescription>
        </Alert>
      )}
      {/* Whop keeps 4 px free for its focus ring. */}
      <Div id={FIELDS_ID} className="-mx-1" />
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {state !== "failed" && (
        <Button
          size="lg"
          className="w-full"
          disabled={!complete || paying}
          onClick={() => void pay()}
        >
          {paying ? t("paying") : t("pay", { price })}
        </Button>
      )}
      <Div id={TERMS_ID} />
    </Div>
  );
}
