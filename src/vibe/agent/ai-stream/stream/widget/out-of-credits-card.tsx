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
import type { BudgetCut } from "../../../chat/threads/[threadId]/messages/widget/balance-cut";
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
  /** The balance cut a reply that had started: what happened, in the server's words. */
  cut?: { kind: BudgetCut; detail: string };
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
  tight = false,
  className,
  children,
}: Pick<
  OutOfCreditsCardProps,
  "locale" | "onDismiss" | "variant" | "className"
> & {
  icon: JSX.Element;
  title: string;
  kind: string;
  /** Title and content alone where the keyboard leaves no height. */
  tight?: boolean;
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
        tight && "[@media(max-height:480px)]:py-0",
        className,
      )}
    >
      <Div className="flex items-start gap-2.5">
        <Span
          className={cn(
            "shrink-0 pt-1.5 text-muted-foreground [&_svg]:size-4",
            tight && "[@media(max-height:480px)]:hidden",
          )}
        >
          {icon}
        </Span>
        <Div className="min-w-0 flex-1 py-1">
          <P
            role="alert"
            className={cn(
              "m-0 break-words text-[15px] font-semibold leading-snug",
              onDismiss && "pr-8",
              tight &&
                "[@media(max-height:480px)]:text-sm [@media(max-height:480px)]:leading-tight",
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
            className={cn(
              "absolute right-0 top-0 size-11 rounded-lg text-muted-foreground",
              tight && "[@media(max-height:480px)]:h-7",
            )}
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
  const { next, account } = useCreditRecoveryOffer(
    locale,
    user,
    logger,
    isGuest,
  );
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
  const waiting = !notice.open && notice.kind !== "running";
  const offersAccount = isGuest && waiting;
  // With the keyboard open a small phone has room for the reason, the time and the button.
  const spare = offersAccount && "[@media(max-height:480px)]:hidden";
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
  const skipLink = waiting && next?.kind === "plan" && (
    <Link
      href={`/${locale}/subscription/buy#billing-offers`}
      className="flex min-h-9 w-fit items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
    >
      {t("action.skip", { plan: next.name, price: next.price })}
    </Link>
  );

  return (
    <NoticeFrame
      icon={<Clock />}
      title={notice.title}
      kind={notice.kind}
      locale={locale}
      onDismiss={onDismiss}
      variant={variant}
      tight={offersAccount}
      className={className}
    >
      <Div
        className={cn(
          offersAccount &&
            "[@media(max-height:480px)]:flex [@media(max-height:480px)]:items-center [@media(max-height:480px)]:justify-between [@media(max-height:480px)]:gap-2",
        )}
      >
        {(sends || notice.lines.length > 0) && (
          <P
            className={cn("m-0 mt-0.5 break-words text-sm leading-snug", spare)}
          >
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
            className={cn(
              "m-0 mt-1 break-words text-sm font-semibold leading-snug tabular-nums",
              offersAccount &&
                "[@media(max-height:480px)]:mt-0 [@media(max-height:480px)]:text-xs [@media(max-height:480px)]:leading-tight",
            )}
          >
            {notice.when}
          </P>
        )}
        {notice.closing && !sends && (
          <P className={cn("m-0 mt-1 break-words text-sm leading-snug", spare)}>
            {notice.closing}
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
            className={cn("mt-2", actionClass, spare)}
            onClick={(): void => {
              onDismiss?.();
              alternative.onPick();
            }}
          >
            {t("action.tryModel", { model: alternative.name })}
          </Button>
        )}
        {offersAutoSend && (
          <Label
            className={cn(
              "mt-1 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm font-normal",
              spare,
            )}
          >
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
        {offersAccount ? (
          <Div className="flex min-h-9 items-center gap-2.5">
            {/* As high as the text line it stands for; the tap area is larger. */}
            <Button
              asChild
              size="sm"
              variant={alternative ? "outline" : "default"}
              className="relative h-8 shrink-0 after:absolute after:inset-x-0 after:-bottom-2 after:-top-1 after:content-['']"
            >
              <Link
                href={`/${locale}/user/signup?callbackUrl=${encodeURIComponent(pathname)}`}
                onClick={(): void => {
                  if (isSlot) {
                    void record("clicked", "slotFull", "slotFull");
                  }
                }}
              >
                {t("action.signUp")}
              </Link>
            </Button>
            <Span
              className={cn(
                "min-w-0 text-xs leading-tight text-muted-foreground",
                spare,
              )}
            >
              {t("action.account", { credits: account.monthly })}
            </Span>
            {skipLink && (
              <Div className="ml-auto hidden shrink-0 @2xl/ooc:block">
                {skipLink}
              </Div>
            )}
          </Div>
        ) : (
          skipLink
        )}
        {/* The plan loads after the card: its line keeps its place, so nothing jumps. */}
        {waiting && next === null && <Div className="min-h-9" />}
      </Div>
    </NoticeFrame>
  );
}

const cutTitle = {
  "errors.balanceStoppedBeforeAnswer": "outOfCredits.cut.stopped",
  "errors.balanceAnsweredEarly": "outOfCredits.cut.early",
  "errors.balanceAnsweredWithoutTools": "outOfCredits.cut.withoutTools",
} as const satisfies Record<BudgetCut, string>;

function WalletCard({
  locale,
  isGuest,
  reason,
  cut,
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

  // A reply that answered needs credits to go on, not another model.
  const answered =
    cut !== undefined && cut.kind !== "errors.balanceStoppedBeforeAnswer";
  const chatLighter =
    !reason && lighterModel === undefined && left > 0
      ? findLighterModel({
          remaining: left,
          currentModelId,
          user,
          availability,
        })
      : null;
  const alternative = answered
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
    if (cut) {
      return { title: t(cutTitle[cut.kind]), detail: cut.detail };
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
