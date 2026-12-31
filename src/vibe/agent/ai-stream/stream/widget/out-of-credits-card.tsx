"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { scopedTranslation as frameworkMessages } from "next-vibe/core/i18n/shared";
import { useCreditSalesOn } from "next-vibe/core/installation-modules/client-modules";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Clock } from "next-vibe/ui/components/icons/Clock";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { Gift } from "next-vibe/ui/components/icons/Gift";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { X } from "next-vibe/ui/components/icons/X";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useRefusalLine } from "next-vibe/unified-ui/_shared/refusal-line";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import type { CreditPolicyReason } from "@/credits/anti-farming/reason";
import { FreeCreditsStatus } from "@/credits/enum";
import {
  useCreditsTotal,
  useFreeCreditsStatus,
  useLimitNotice,
} from "@/credits/hooks";
import { scopedTranslation as creditMessages } from "@/credits/i18n";
import { useFreeTierFunnel } from "@/credits/public-cap/funnel/hooks";
import { formatCreditAmount } from "@/products/credit-money";
import { useCreditRecoveryOffer } from "@/subscription/create/credit-offers";
import { VerifyEmailCreditsPrompt } from "@/user/public/verify-email/credits-prompt";

import { useProviderAvailability } from "../../../availability/env-availability-store";
import { useModelSelectorState } from "../../../chat/hooks/model-selector-state";
import { useChatReturnPath } from "../../../chat/hooks/use-chat-navigation-store";
import { scopedTranslation as freeUseMessages } from "../../free-use-notice/i18n";
import { useFreeUseNotice } from "../../free-use-notice/use-notice";
import type { ChatModelId } from "../../models-definitions";
import { scopedTranslation } from "../i18n";
import { findLighterModel } from "./daily-limit";

interface OutOfCreditsCardProps {
  locale: CountryLanguage;
  isGuest: boolean;
  reason?: CreditPolicyReason;
  onDismiss?: () => void;
  onRetry?: () => void;
  /** The composer can hold the message and send it once free chat opens. */
  autoSend?: { chosen: boolean; onChange: (chosen: boolean) => void };
  onPickModel?: (model: ChatModelId) => void;
  variant?: "composer" | "card";
  allowance?: AllowanceRefusal;
  balance?: number;
  currentModelId?: string;
  /** A non-chat surface can supply its own offer, or null to disable it. */
  lighterModel?: { name: string; onPick: () => void } | null;
  className?: string;
}

/**
 * Two different things, told apart at a glance: a pause that traffic causes
 * for everyone, and a wallet that is empty.
 */
export function OutOfCreditsCard(props: OutOfCreditsCardProps): JSX.Element {
  // The card says the refusal: the form adds no notice of its own
  useRefusalLine(true);
  const sellsCredits = useCreditSalesOn();
  if (
    !props.isGuest &&
    (!sellsCredits || props.reason === "errorTypes.spend_limit_reached")
  ) {
    return <LimitCard {...props} />;
  }
  return props.allowance && !props.reason ? (
    <FreeUsePauseCard {...props} allowance={props.allowance} />
  ) : (
    <WalletCard {...props} />
  );
}

/** A limit an administrator set stopped this: no prices, but a way to ask. */
function LimitCard({
  locale,
  onDismiss,
  variant,
  className,
}: OutOfCreditsCardProps): JSX.Element {
  const { title, detail, action } = useLimitNotice(
    useWidgetUser(),
    useWidgetLogger(),
    locale,
  );
  return (
    <NoticeFrame
      icon={<Clock />}
      title={title}
      kind="limit"
      locale={locale}
      onDismiss={onDismiss}
      variant={variant}
      className={className}
    >
      {detail && (
        <P className="m-0 mt-0.5 break-words text-sm leading-snug text-muted-foreground">
          {detail}
        </P>
      )}
      <Button asChild className={cn("mt-2", actionClass)}>
        <Link href={action.href}>{action.label}</Link>
      </Button>
    </NoticeFrame>
  );
}

const actionClass =
  "min-h-11 h-auto w-full whitespace-normal text-center @sm/ooc:w-auto";

function NoticeFrame({
  icon,
  title,
  locale,
  onDismiss,
  variant,
  kind,
  className,
  children,
}: Pick<
  OutOfCreditsCardProps,
  "locale" | "onDismiss" | "variant" | "className"
> & {
  icon: JSX.Element;
  title: string;
  kind: string;
  children?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      data-testid="out-of-credits-card"
      data-kind={kind}
      className={cn(
        "@container/ooc relative w-full min-w-0 rounded-lg border border-border bg-card px-3 py-2 text-card-foreground",
        variant !== "composer" && "max-w-md rounded-xl",
        className,
      )}
    >
      <Div className="flex items-start gap-2.5">
        <Span className="shrink-0 pt-1.5 text-muted-foreground [&_svg]:size-4">
          {icon}
        </Span>
        <Div className="min-w-0 flex-1 py-1">
          <P
            role="alert"
            className={cn(
              "m-0 break-words text-[15px] font-semibold leading-snug",
              onDismiss && "pr-8",
            )}
          >
            {title}
          </P>
          {children}
        </Div>
        {onDismiss && (
          <Button
            type="button"
            variant="ghost"
            size="unset"
            onClick={onDismiss}
            aria-label={t("outOfCredits.dismiss")}
            className="absolute right-0 top-0 size-11 rounded-lg text-muted-foreground"
          >
            <X className="size-4" />
          </Button>
        )}
      </Div>
    </Div>
  );
}

/** Everyone who waited is let in within these seconds, not in the same one. */
const AUTO_SEND_SPREAD_MS = 8000;

function FreeUsePauseCard({
  locale,
  isGuest,
  onDismiss,
  onRetry,
  autoSend,
  onPickModel,
  variant,
  allowance,
  balance,
  currentModelId,
  lighterModel,
  className,
}: OutOfCreditsCardProps & { allowance: AllowanceRefusal }): JSX.Element {
  const { t } = freeUseMessages.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const wallet = useCreditsTotal(
    user,
    logger,
    !isGuest && balance === undefined,
  );
  const chatLighter =
    lighterModel === undefined && allowance.scope !== "inFlight"
      ? findLighterModel({
          remaining: allowance.remaining,
          currentModelId,
          user,
          availability,
        })
      : null;
  // What is left lets no model answer: the pause covers all of them.
  const nothingFits = lighterModel === undefined && !chatLighter;
  const { notice, formatAt } = useFreeUseNotice(
    nothingFits ? { ...allowance, remaining: 0 } : allowance,
    locale,
    {
      inChat: lighterModel === undefined || variant === "composer",
      balance: balance ?? wallet,
    },
  );
  const { next } = useCreditRecoveryOffer(locale, user, logger, isGuest);
  const pathname = useChatReturnPath(locale);
  const isSlot = allowance.scope === "slot";
  const {
    record,
    canRecordImpression,
    data: funnel,
  } = useFreeTierFunnel(user, logger, isSlot);
  const recordedSlot = useRef<string | null>(null);
  const [bookedFor, setBookedFor] = useState<Date | null>(null);
  const [booking, setBooking] = useState(false);
  const { resetsAt } = allowance;

  useEffect(() => {
    if (!isSlot || !canRecordImpression || recordedSlot.current === resetsAt) {
      return;
    }
    recordedSlot.current = resetsAt;
    void record("shown", "slotFull", "slotFull");
  }, [canRecordImpression, isSlot, record, resetsAt]);

  const sends = notice.open && autoSend?.chosen === true && Boolean(onRetry);
  const send = useEffectEvent(() => onRetry?.());
  useEffect(() => {
    if (!sends) {
      return undefined;
    }
    const timer = setTimeout(send, Math.random() * AUTO_SEND_SPREAD_MS);
    return (): void => clearTimeout(timer);
  }, [sends]);

  const alternative = notice.open
    ? null
    : (lighterModel ??
      (chatLighter && {
        name: chatLighter.model.name,
        onPick: (): void => {
          if (onPickModel) {
            onPickModel(chatLighter.model.id);
          } else {
            useModelSelectorState.getState().setModelSelectorOpen(true);
          }
        },
      }));
  // An account ends the wait only where its larger share covers the message.
  const accountHelps =
    isGuest &&
    !notice.open &&
    allowance.scope === "highDemand" &&
    typeof allowance.nextDailyLimit === "number" &&
    typeof allowance.dailyLimit === "number" &&
    (allowance.requestedCredits ?? 0) <=
      allowance.remaining + allowance.nextDailyLimit - allowance.dailyLimit &&
    allowance.nextDailyLimit > allowance.dailyLimit;
  const canBook =
    isSlot &&
    !allowance.paced &&
    !notice.open &&
    funnel?.notifyAvailable === true;
  const offersAutoSend =
    autoSend !== undefined &&
    onRetry !== undefined &&
    notice.shortWait &&
    !canBook;

  return (
    <NoticeFrame
      icon={<Clock />}
      title={notice.title}
      kind={notice.kind}
      locale={locale}
      onDismiss={onDismiss}
      variant={variant}
      className={className}
    >
      {(sends || notice.lines.length > 0) && (
        <P className="m-0 mt-0.5 break-words text-sm leading-snug">
          {(sends ? [t("action.sending")] : notice.lines).map((line) => (
            <Span key={line} className="block">
              {line}
            </Span>
          ))}
        </P>
      )}
      {notice.when && (
        <P
          aria-live="polite"
          className="m-0 mt-1 break-words text-sm font-semibold leading-snug tabular-nums"
        >
          {notice.when}
        </P>
      )}
      {(notice.open || notice.kind === "running") && onRetry && !sends && (
        <Button
          type="button"
          variant={notice.open ? "default" : "outline"}
          className={cn("mt-2", actionClass)}
          onClick={onRetry}
        >
          {t("action.sendNow")}
        </Button>
      )}
      {alternative && (
        <Button
          type="button"
          className={cn("mt-2", actionClass)}
          onClick={(): void => {
            onDismiss?.();
            alternative.onPick();
          }}
        >
          {t("action.tryModel", { model: alternative.name })}
        </Button>
      )}
      {!alternative && accountHelps && (
        <Button asChild className={cn("mt-2", actionClass)}>
          <Link
            href={`/${locale}/user/signup?callbackUrl=${encodeURIComponent(pathname)}`}
          >
            {scopedTranslation.scopedT(locale).t("outOfCredits.guest.signUp")}
          </Link>
        </Button>
      )}
      {offersAutoSend && (
        <Label className="mt-1 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm font-normal">
          <Checkbox
            checked={autoSend.chosen}
            onCheckedChange={autoSend.onChange}
          />
          <Span className="flex flex-col leading-snug">
            {t("action.autoSend")}
            <Span className="text-xs text-muted-foreground">
              {t("action.keepOpen")}
            </Span>
          </Span>
        </Label>
      )}
      {canBook &&
        (bookedFor ? (
          <P className="m-0 mt-2 text-sm text-muted-foreground">
            {t("action.booked", { when: formatAt(bookedFor) })}
          </P>
        ) : (
          <Button
            type="button"
            variant="outline"
            className={cn("mt-2", actionClass)}
            disabled={booking}
            onClick={async (): Promise<void> => {
              setBooking(true);
              try {
                const result = await record("notify", "slotFull", "slotFull");
                if (result?.notifyAt) {
                  setBookedFor(new Date(result.notifyAt));
                }
              } finally {
                setBooking(false);
              }
            }}
          >
            {t("action.notify")}
          </Button>
        ))}
      {!notice.open && notice.kind !== "running" && next?.kind === "plan" && (
        <Link
          href={`/${locale}/subscription/buy#billing-offers`}
          className="flex min-h-9 w-fit items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {t("action.skip", { plan: next.name, price: next.price })}
        </Link>
      )}
      {/* The plan loads after the card: its line keeps its place, so nothing jumps. */}
      {!notice.open && notice.kind !== "running" && next === null && (
        <Div className="min-h-9" />
      )}
    </NoticeFrame>
  );
}

function WalletCard({
  locale,
  isGuest,
  reason,
  onDismiss,
  onPickModel,
  variant,
  balance,
  currentModelId,
  lighterModel,
  className,
}: OutOfCreditsCardProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: creditT } = creditMessages.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const pathname = useChatReturnPath(locale);
  const wallet = useCreditsTotal(
    user,
    logger,
    !isGuest && balance === undefined,
  );
  const freeStatus = useFreeCreditsStatus(user, logger, !isGuest);
  const { timeZone, refill, next, account } = useCreditRecoveryOffer(
    locale,
    user,
    logger,
    isGuest,
  );
  const left = balance ?? wallet ?? 0;
  const buy = `/${locale}/subscription/buy`;

  if (!reason && freeStatus === FreeCreditsStatus.VERIFY_EMAIL) {
    return (
      <Div
        role="alert"
        data-testid="out-of-credits-card"
        className={cn(
          "w-full rounded-lg border border-border bg-card px-3 py-2",
          className,
        )}
      >
        <VerifyEmailCreditsPrompt locale={locale} variant="lead" />
      </Div>
    );
  }

  const chatLighter =
    !reason && lighterModel === undefined && left > 0
      ? findLighterModel({
          remaining: left,
          currentModelId,
          user,
          availability,
        })
      : null;
  const alternative =
    lighterModel ??
    (chatLighter && {
      name: chatLighter.model.name,
      onPick: (): void => {
        if (onPickModel) {
          onPickModel(chatLighter.model.id);
        } else {
          useModelSelectorState.getState().setModelSelectorOpen(true);
        }
      },
    });

  const head = ((): { title: string; detail: string | null } => {
    if (reason) {
      return {
        title: frameworkMessages.scopedT(locale).t(reason),
        detail: null,
      };
    }
    if (next?.kind === "payment") {
      return {
        title: t("outOfCredits.compact.pastDue"),
        detail: t("outOfCredits.compact.pastDueDetail"),
      };
    }
    if (freeStatus === FreeCreditsStatus.SUBNET_LIMIT) {
      return {
        title: creditT(FreeCreditsStatus.SUBNET_LIMIT),
        detail: creditT("get.freeStatus.subnetLimit"),
      };
    }
    if (left > 0) {
      return {
        title: t("outOfCredits.member.shortTitle"),
        detail: t("outOfCredits.compact.balance", {
          balance: formatCreditAmount(Math.floor(left * 100) / 100, locale),
        }),
      };
    }
    if (isGuest) {
      return {
        title: t("outOfCredits.compact.freeUsed"),
        detail: t("outOfCredits.guest.description", {
          signedIn: account.monthly,
          max: account.withNewsletter,
        }),
      };
    }
    return {
      title: t(
        next?.kind === "plan"
          ? "outOfCredits.compact.freeUsed"
          : "outOfCredits.member.title",
      ),
      detail: refill
        ? t("outOfCredits.compact.refillOn", {
            date: new Intl.DateTimeFormat(stableIntlLocale(locale), {
              timeZone,
              day: "numeric",
              month: "long",
            }).format(refill),
          })
        : null,
    };
  })();

  const action = ((): { label: string; href: string } | null => {
    if (isGuest) {
      return reason
        ? null
        : {
            label: t("outOfCredits.guest.signUp"),
            href: `/${locale}/user/signup?callbackUrl=${encodeURIComponent(pathname)}`,
          };
    }
    switch (next?.kind) {
      case "payment":
        return {
          label: t("outOfCredits.compact.reviewPayment"),
          href: `/${locale}/subscription/overview`,
        };
      case "pack":
        return {
          label: t("outOfCredits.compact.pack", { price: next.price }),
          href: `${buy}#pack-card`,
        };
      case "plan":
        return {
          label: t("outOfCredits.compact.plan", {
            name: next.name,
            price: next.price,
          }),
          href: `${buy}#billing-offers`,
        };
      case "unknown":
        return { label: creditT("purchase.post.title"), href: buy };
      case undefined:
      default:
        return null;
    }
  })();

  return (
    <NoticeFrame
      icon={<Coins />}
      title={head.title}
      kind="wallet"
      locale={locale}
      onDismiss={onDismiss}
      variant={variant}
      className={className}
    >
      {head.detail && (
        <P className="m-0 mt-0.5 break-words text-sm leading-snug text-muted-foreground">
          {head.detail}
        </P>
      )}
      {alternative && next?.kind !== "payment" ? (
        <Button
          type="button"
          className={cn("mt-2", actionClass)}
          onClick={(): void => {
            onDismiss?.();
            alternative.onPick();
          }}
        >
          {freeUseMessages
            .scopedT(locale)
            .t("action.tryModel", { model: alternative.name })}
        </Button>
      ) : (
        action && (
          <Button asChild className={cn("mt-2", actionClass)}>
            <Link href={action.href}>{action.label}</Link>
          </Button>
        )
      )}
    </NoticeFrame>
  );
}

/** Icon tile + title + one line: the shared head of every state. */
function CardHead({
  icon,
  title,
  description,
}: {
  icon: JSX.Element;
  title: string;
  description: string;
}): JSX.Element {
  return (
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
      </Div>
    </Div>
  );
}

/**
 * Guest head + sign up (primary) / log in (secondary). Both return to the
 * current page after auth.
 */
function GuestAuthBody({
  locale,
  title,
  description,
  signupTestId,
}: {
  locale: CountryLanguage;
  title: string;
  description: string;
  signupTestId?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const pathname = useChatReturnPath(locale);
  // Signup and login both return to this exact chat.
  const callback = `callbackUrl=${encodeURIComponent(pathname)}`;

  return (
    <Div className="flex flex-col gap-3 @2xl/ooc:flex-row @2xl/ooc:items-center @2xl/ooc:gap-6">
      <Div className="flex min-w-0 flex-1 flex-col gap-2">
        <CardHead
          icon={<Gift className="h-4 w-4" />}
          title={title}
          description={description}
        />
        <Div className="pl-11">
          <P
            data-testid="guest-privacy-line"
            className="m-0 flex items-start gap-1.5 text-xs leading-snug text-muted-foreground"
          >
            <Lock className="mt-px h-3 w-3 flex-shrink-0" />
            <Span>{t("outOfCredits.guest.privacy")}</Span>
          </P>
        </Div>
      </Div>
      <Div className="flex flex-shrink-0 flex-col gap-2 @md/ooc:ml-11 @md/ooc:flex-row @md/ooc:flex-wrap @md/ooc:items-center @md/ooc:gap-x-4 @md/ooc:gap-y-2 @2xl/ooc:ml-0">
        <Button asChild size="sm" className="w-full @md/ooc:w-auto">
          <Link
            data-testid={signupTestId}
            href={`/${locale}/user/signup?${callback}`}
          >
            <Gift className="mr-1.5 h-4 w-4" />
            {t("outOfCredits.guest.signUp")}
          </Link>
        </Button>
        <P className="m-0 whitespace-nowrap text-center text-xs text-muted-foreground @md/ooc:text-left">
          {t("outOfCredits.guest.haveAccount")}{" "}
          <Link
            href={`/${locale}/user/login?${callback}`}
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            {t("outOfCredits.guest.logIn")}
          </Link>
        </P>
      </Div>
    </Div>
  );
}

/**
 * Guest in a folder only signed-in users may post in (Public): the way to an
 * account instead of a bare "no permission" line. Same chrome as the
 * out-of-credits card in the composer.
 */
export function SignInToPostCard({
  locale,
  className,
}: {
  locale: CountryLanguage;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      data-testid="sign-in-to-post-card"
      className={cn("@container/ooc relative w-full px-1 pb-3 pt-1", className)}
    >
      <GuestAuthBody
        locale={locale}
        title={t("input.signInToPost.title")}
        description={t("input.signInToPost.description")}
      />
    </Div>
  );
}
