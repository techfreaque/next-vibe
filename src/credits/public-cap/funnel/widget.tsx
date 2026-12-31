/**
 * Free-Tier Funnel Widgets
 *
 * FreeTierPrompt: the dismissible line above the chat composer that offers
 * the visitor's next free tier (sign up, newsletter, Starter plan). Shown on
 * the visitor's own progress (half of their monthly free credits used) or,
 * on busy hours, at once for everyone it applies to. At most once per
 * browser session per prompt; never for paid pools.
 *
 * FreeTierFunnelWidget / FreeTierFunnelEventWidget: the endpoint views
 * (web, CLI, MCP) of the same state and of a recorded event.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Crown } from "next-vibe/ui/components/icons/Crown";
import { Gift } from "next-vibe/ui/components/icons/Gift";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { X } from "next-vibe/ui/components/icons/X";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { usePathname } from "next-vibe/ui/hooks/use-navigation";
import { getSessionItem, setSessionItem } from "next-vibe/ui/lib/storage";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useState } from "react";

import { NewsletterCreditOffer } from "@/newsletter/credit-bonus/enum";
import { useNewsletterCreditBonus } from "@/newsletter/credit-bonus/hooks";
import { newsletterOfferReceipt } from "@/newsletter/credit-bonus/receipt";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";
import { formatCreditAmount } from "@/products/credit-money";
import { getPricingParams } from "@/products/repository-client";

import { FUNNEL_SESSION_KEY_PREFIX } from "./constants";
import type definitions from "./definition";
import type { FreeTierFunnelGetResponseOutput } from "./definition";
import { useFreeTierFunnel } from "./hooks";
import { scopedTranslation } from "./i18n";

type PersonalPrompt = NonNullable<FreeTierFunnelGetResponseOutput["prompt"]>;

/** Blocked storage (private mode) reads as unset and never stores: show nothing then. */
function claimSessionSlot(
  prompt: PersonalPrompt,
  logger: EndpointLogger,
): boolean {
  const key = `${FUNNEL_SESSION_KEY_PREFIX}${prompt}`;
  if (getSessionItem(key, logger)) {
    return false;
  }
  setSessionItem(key, "shown", logger);
  return getSessionItem(key, logger) === "shown";
}

export function FreeTierPrompt({
  locale,
  user,
  logger,
  className,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  className?: string;
}): JSX.Element | null {
  const { data, record, canRecordImpression } = useFreeTierFunnel(
    user,
    logger,
    true,
  );
  const prompt = data?.prompt ?? null;
  const newsletter = useNewsletterCreditBonus(
    user,
    logger,
    prompt === "newsletter",
  );
  const newsletterOffer = newsletter.data?.offer;
  // The newsletter prompt only makes sense while the bonus is on offer or
  // waiting for the confirm click; wait for that answer before deciding.
  const ready =
    prompt !== "newsletter" ||
    newsletterOffer === NewsletterCreditOffer.AVAILABLE ||
    newsletterOffer === NewsletterCreditOffer.PENDING_CONFIRMATION;
  const [shown, setShown] = useState<PersonalPrompt | null>(null);

  useEffect(() => {
    if (!data || !prompt || !ready || shown !== null || !canRecordImpression) {
      return;
    }
    if (!claimSessionSlot(prompt, logger)) {
      return;
    }
    void record("shown", data.stage, prompt).finally(() => {
      setShown(prompt);
    });
  }, [data, prompt, ready, shown, record, logger, canRecordImpression]);

  if (!data || shown === null || shown !== prompt) {
    return null;
  }

  return (
    <FreeTierPromptView
      locale={locale}
      data={data}
      prompt={shown}
      newsletter={newsletter}
      onClick={(): void => {
        void record("clicked", data.stage, shown);
      }}
      onDismiss={(): void => {
        void record("dismissed", data.stage, shown);
        setShown(null);
        // Stays closed for this session: the slot was claimed when shown.
        setSessionItem(
          `${FUNNEL_SESSION_KEY_PREFIX}${shown}`,
          "dismissed",
          logger,
        );
      }}
      className={className}
    />
  );
}

/**
 * Pure view (also used for screenshots and tests): icon tile, title, one
 * line on why now, the action and a close button.
 */
export function FreeTierPromptView({
  locale,
  data,
  prompt,
  newsletter,
  onClick,
  onDismiss,
  className,
}: {
  locale: CountryLanguage;
  data: FreeTierFunnelGetResponseOutput;
  prompt: PersonalPrompt;
  newsletter: ReturnType<typeof useNewsletterCreditBonus>;
  onClick: () => void;
  onDismiss: () => void;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const pathname = usePathname();
  const [claimError, setClaimError] = useState<string | null>(null);
  const pricing = getPricingParams(locale);
  const used = formatCreditAmount(
    Math.max(0, data.freeAllowance - data.freeLeft),
    locale,
  );
  const allowance = formatCreditAmount(data.freeAllowance, locale);
  const limitParams = {
    limit: formatCreditAmount(data.dailyLimit, locale),
    next: formatCreditAmount(data.nextDailyLimit ?? data.dailyLimit, locale),
  };
  const bonus =
    prompt === "signup"
      ? FREE_CREDIT_ALLOWANCE.signedIn
      : FREE_CREDIT_ALLOWANCE.newsletterBonus;
  const reasonLine =
    data.promptReason === "halfUsed"
      ? t("prompt.used", { used, allowance })
      : data.promptReason === "busy"
        ? t("prompt.busy")
        : null;

  const title =
    prompt === "plan"
      ? t("prompt.plan.title", {
          credits: pricing.subscriptionCredits,
          price: pricing.subscriptionPrice,
        })
      : prompt === "signup"
        ? t("prompt.signup.title", { bonus })
        : t("prompt.newsletter.title", { bonus });
  const benefit =
    data.promptReason === "limited"
      ? prompt === "plan"
        ? t("prompt.plan.limited", limitParams)
        : prompt === "signup"
          ? t("prompt.signup.limited", limitParams)
          : t("prompt.newsletter.limited", limitParams)
      : prompt === "plan"
        ? t("prompt.plan.benefit")
        : prompt === "signup"
          ? t("prompt.signup.benefit", { bonus })
          : t("prompt.newsletter.benefit", { bonus });
  const description = reasonLine ? `${reasonLine} ${benefit}` : benefit;
  const icon =
    prompt === "plan" ? (
      <Crown className="h-4 w-4" />
    ) : prompt === "signup" ? (
      <Gift className="h-4 w-4" />
    ) : (
      <Mail className="h-4 w-4" />
    );
  const email = newsletter.data?.email ?? "";
  const pending =
    newsletter.data?.offer === NewsletterCreditOffer.PENDING_CONFIRMATION;
  const claimed = newsletter.data
    ? newsletterOfferReceipt(locale, newsletter.data)
    : null;
  const claimResult = pending
    ? t("prompt.newsletter.pending", { email })
    : claimed;

  return (
    <Div
      data-testid="free-tier-prompt"
      data-prompt={prompt}
      data-stage={data.stage}
      className={cn(
        "@container/ftp relative w-full px-1 pb-3 pt-1 border-b border-border/60",
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="unset"
        onClick={onDismiss}
        title={t("prompt.dismiss")}
        aria-label={t("prompt.dismiss")}
        className="absolute right-0 top-0 h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </Button>
      <Div className="flex flex-col gap-3 pr-8 @2xl/ftp:flex-row @2xl/ftp:items-center @2xl/ftp:gap-6">
        <Div className="flex min-w-0 flex-1 items-start gap-3">
          <Div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
            {icon}
          </Div>
          <Div className="flex min-w-0 flex-col gap-0.5 pt-px">
            <P className="m-0 text-sm font-semibold leading-tight text-foreground">
              {title}
            </P>
            <P className="m-0 text-sm leading-snug text-muted-foreground">
              {description}
            </P>
            {prompt === "newsletter" && !claimResult && email && (
              <P className="m-0 text-xs leading-snug text-muted-foreground">
                {t("prompt.newsletter.consent", { email })}
              </P>
            )}
            {claimError && (
              <Div
                role="alert"
                className="mt-1 flex items-start gap-1.5 text-xs text-destructive"
              >
                <AlertCircle className="mt-px h-3.5 w-3.5 flex-shrink-0" />
                <Span>{claimError}</Span>
              </Div>
            )}
          </Div>
        </Div>
        <Div className="flex flex-shrink-0 @md/ftp:pl-11 @2xl/ftp:pl-0">
          {prompt === "signup" && (
            <Button asChild size="sm" className="w-full @md/ftp:w-auto">
              <Link
                data-testid="free-tier-prompt-signup"
                href={`/${locale}/user/signup?callbackUrl=${encodeURIComponent(pathname)}`}
                onClick={onClick}
              >
                <Gift className="mr-1.5 h-4 w-4" />
                {t("prompt.signup.cta")}
              </Link>
            </Button>
          )}
          {prompt === "plan" && (
            <Button asChild size="sm" className="w-full @md/ftp:w-auto">
              <Link
                data-testid="free-tier-prompt-plan"
                href={`/${locale}/subscription/buy`}
                onClick={onClick}
              >
                <Crown className="mr-1.5 h-4 w-4" />
                {t("prompt.plan.cta")}
              </Link>
            </Button>
          )}
          {prompt === "newsletter" &&
            (claimResult ? (
              <P
                data-testid={
                  pending
                    ? "free-tier-prompt-pending"
                    : "free-tier-prompt-claimed"
                }
                className="m-0 flex items-start gap-1.5 text-xs leading-snug text-muted-foreground"
              >
                <Mail className="mt-px h-3.5 w-3.5 flex-shrink-0 text-primary" />
                <Span>{claimResult}</Span>
              </P>
            ) : (
              <Button
                type="button"
                size="sm"
                data-testid="free-tier-prompt-newsletter"
                disabled={newsletter.isClaiming}
                className="w-full @md/ftp:w-auto"
                onClick={async (): Promise<void> => {
                  setClaimError(null);
                  onClick();
                  const result = await newsletter.claim();
                  if (result.kind === "error") {
                    setClaimError(result.message);
                  }
                }}
              >
                {newsletter.isClaiming ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    {t("prompt.newsletter.claiming")}
                  </>
                ) : (
                  <>
                    <Mail className="mr-1.5 h-4 w-4" />
                    {t("prompt.newsletter.cta", { bonus })}
                  </>
                )}
              </Button>
            ))}
        </Div>
      </Div>
    </Div>
  );
}

/** GET view: stage this hour, tier, its daily limit and the next step. */
export function FreeTierFunnelWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definitions.GET>();
  if (!data) {
    return <WidgetShell layout="compact">{null}</WidgetShell>;
  }
  const nextSlot = new Date(data.nextSlotAt).toLocaleTimeString(
    stableIntlLocale(locale),
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  );
  const rows: Array<[string, string]> = [
    [t("get.stage"), t(`widget.stage.${data.stage}`)],
    [t("get.tier"), t(`widget.tier.${data.tier}`)],
    [
      t("get.freeLeft"),
      `${formatCreditAmount(data.freeLeft, locale)} / ${formatCreditAmount(data.freeAllowance, locale)}`,
    ],
    [t("get.dailyLimit"), formatCreditAmount(data.dailyLimit, locale)],
    [t("get.nextSlotAt"), t("widget.nextSlot", { time: nextSlot })],
  ];
  return (
    <WidgetShell layout="compact">
      <Div className="flex flex-col gap-1 text-sm">
        {rows.map(([label, value]) => (
          <Div key={label} className="flex justify-between gap-4">
            <Span className="text-muted-foreground">{label}</Span>
            <Span className="font-medium text-foreground">{value}</Span>
          </Div>
        ))}
        {!data.prompt && (
          <P className="m-0 text-xs text-muted-foreground">
            {t("widget.none")}
          </P>
        )}
      </Div>
    </WidgetShell>
  );
}

/** POST view: the event was recorded, and when the email goes out. */
export function FreeTierFunnelEventWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definitions.POST>();
  return (
    <WidgetShell layout="compact">
      {data && (
        <P className="m-0 text-sm text-foreground">
          {data.notifyAt
            ? `${t("post.notifyAt")}: ${new Date(
                data.notifyAt,
              ).toLocaleTimeString(stableIntlLocale(locale), {
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : t("post.success.description")}
        </P>
      )}
    </WidgetShell>
  );
}
