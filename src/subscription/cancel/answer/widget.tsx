"use client";

/**
 * Opens by itself once a plan IS canceled: says so, then asks why. Every tap
 * saves the whole answer at once, so nothing is lost when the page is closed.
 */

import {
  formatAnswerCredits,
  formatAnswerPriceLabel,
} from "next-vibe/agent/models/pricing/price-label";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EarlyTaps } from "next-vibe/ui/components/early-taps";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { H1, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useViewerDay } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";

import { usePriceLocale } from "@/products/account-currency";
import { getPricingParams } from "@/products/repository-client";
import { scopedTranslation as plansPageTranslation } from "@/subscription/create/plans-page/i18n";
import { PageError } from "@/subscription/create/plans-page/page-error";
import {
  CancellationReason,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { useSubscription } from "@/subscription/hooks";
import { KeepPlanButton, planNameOf } from "@/subscription/keep-plan-offer";

import { FOLLOW_UP_TEXT_MAX } from "./constants";
import definitions, {
  type CancellationAnswerGetResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  type AskedReason,
  CHOICES,
  COST_CHOICES,
  MODEL_QUESTIONS,
  MORE_REASONS,
  OTHER_AIS,
  REASON_KEYS,
  reasonsInOrder,
  takesOneChoice,
} from "./reasons";

type Cancellation = CancellationAnswerGetResponseOutput["cancellation"];

interface Viewer {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

interface Answer {
  reasons: AskedReason[];
  choices: string[];
  text: string;
  threadId: string | null;
}

/** Typing is saved after this pause, or when the field is left. */
const TYPING_PAUSE_MS = 700;

/** Without an answer from the server for this long, the page says so. */
const NO_REPLY_MS = 4000;

type SaveStatus = "idle" | "saving" | "saved" | "failed";

/** Sends the newest answer, one request at a time. */
function useSave(
  { user, logger }: Viewer,
  link: { id: string; token: string } | undefined,
): {
  status: SaveStatus;
  save: (answer: Answer, textTouched: boolean) => Promise<void>;
} {
  const mutation = useApiMutation(definitions.POST, logger, user);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const waiting = useRef<{ answer: Answer; textTouched: boolean } | null>(null);
  const sending = useRef(false);
  const save = async (answer: Answer, textTouched: boolean): Promise<void> => {
    waiting.current = { answer, textTouched };
    setStatus("saving");
    if (sending.current) {
      return;
    }
    sending.current = true;
    // Without a connection the request waits for one and does not fail.
    const noReply = setTimeout(() => setStatus("failed"), NO_REPLY_MS);
    while (waiting.current) {
      const next: { answer: Answer; textTouched: boolean } = waiting.current;
      waiting.current = null;
      const response = await mutation.mutateAsync({
        requestData: {
          ...link,
          reasons: next.answer.reasons,
          followUpChoices: next.answer.choices,
          followUpText: next.textTouched ? next.answer.text : undefined,
          threadId: next.answer.threadId,
        },
      });
      if (!waiting.current) {
        setStatus(response.success ? "saved" : "failed");
      }
    }
    clearTimeout(noReply);
    sending.current = false;
  };
  return { status, save };
}

function CancelSurvey({
  cancellation,
  link,
  picked,
  ...viewer
}: Viewer & {
  cancellation: Cancellation;
  /** From the confirmation mail: works without signing in. */
  link?: { id: string; token: string };
  /** The reason tapped in the mail. */
  picked?: AskedReason;
}): JSX.Element {
  const { locale } = viewer;
  const { t } = scopedTranslation.scopedT(locale);
  const { status, save } = useSave(viewer, link);
  const [answer, setAnswer] = useState<Answer>(() => ({
    reasons:
      picked && !cancellation.reasons.includes(picked)
        ? [...cancellation.reasons, picked]
        : cancellation.reasons,
    choices: cancellation.followUpChoices,
    text: cancellation.followUpText ?? "",
    threadId: cancellation.threadId,
  }));
  const [tapped, setTapped] = useState<AskedReason | undefined>(picked);
  const textTouched = useRef(false);
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = (next: Answer): void => {
    if (typing.current) {
      clearTimeout(typing.current);
      typing.current = null;
    }
    void save(next, textTouched.current);
  };
  const change = (next: Answer): void => {
    setAnswer(next);
    send(next);
  };

  // The tap in the mail is saved here and not by the server while it loads the
  // page: mail programs open links on their own to check them.
  const fromMail = useRef(
    picked !== undefined && !cancellation.reasons.includes(picked),
  );
  useEffect(() => {
    if (fromMail.current) {
      fromMail.current = false;
      void save(answer, false);
    }
  }, [answer, save]);

  const toggle = (reason: AskedReason): void => {
    setTapped(reason);
    const reasons = answer.reasons.includes(reason)
      ? answer.reasons.filter((one) => one !== reason)
      : [...answer.reasons, reason];
    change(
      reasons[0] === answer.reasons[0]
        ? { ...answer, reasons }
        : { ...answer, reasons, choices: [], threadId: null },
    );
  };

  const type = (text: string): void => {
    textTouched.current = true;
    const next = { ...answer, text };
    setAnswer(next);
    if (typing.current) {
      clearTimeout(typing.current);
    }
    typing.current = setTimeout(() => send(next), TYPING_PAUSE_MS);
  };

  const retry = (
    <Button
      type="button"
      variant="link"
      className="h-auto min-h-11 shrink-0 p-0 text-sm text-foreground underline"
      onClick={() => send(answer)}
    >
      {t("page.retry")}
    </Button>
  );

  // The reason tapped in the mail comes first: its question is then in view.
  const usual = reasonsInOrder(cancellation.id);
  const order =
    picked && usual.includes(picked)
      ? [picked, ...usual.filter((reason) => reason !== picked)]
      : usual;
  const half = Math.ceil(order.length / 2);
  const columns = [order.slice(0, half), order.slice(half)];

  return (
    <Div data-testid="cancel-survey" className="flex flex-col">
      <CancelState {...viewer} cancellation={cancellation} />
      <H1 className="m-0 mt-8 text-4xl font-semibold tracking-tight text-balance sm:mt-12 md:text-6xl">
        {t("page.question")}
      </H1>
      <Div aria-live="polite" className="mt-3 min-h-12 sm:min-h-7">
        {status === "failed" ? (
          <Div className="flex flex-wrap items-center gap-x-3">
            <PageError message={t("page.notSaved")} />
            {retry}
          </Div>
        ) : (
          <P
            className={cn(
              "m-0 text-base sm:text-lg",
              status === "saved"
                ? "font-medium text-foreground"
                : "text-muted-foreground",
              status === "saving" && "invisible",
            )}
          >
            {t(status === "idle" ? "page.hint" : "page.saved")}
          </P>
        )}
      </Div>
      <EarlyTaps className="mt-5 flex flex-col gap-2.5 sm:mt-7 md:flex-row md:gap-3">
        {columns.map((reasons) => (
          <Div
            key={reasons[0]}
            className="flex min-w-0 flex-1 flex-col gap-2.5 md:gap-3"
          >
            {reasons.map((reason) => {
              const chosen = answer.reasons.includes(reason);
              return (
                <Div
                  key={reason}
                  className={cn(
                    "rounded-xl border transition-colors",
                    chosen
                      ? "border-primary bg-primary/5"
                      : "bg-card hover:border-foreground/30",
                  )}
                >
                  <Div className="flex items-center">
                    <Button
                      type="button"
                      variant="ghost"
                      aria-pressed={chosen}
                      data-testid={`cancel-reason-${REASON_KEYS[reason]}`}
                      className="h-auto min-h-14 min-w-0 flex-1 justify-start whitespace-normal rounded-xl px-4 py-3 text-left text-base font-medium leading-snug hover:bg-transparent sm:px-5"
                      onClick={() => toggle(reason)}
                    >
                      {t(`reasons.${REASON_KEYS[reason]}`)}
                    </Button>
                    {/* On a phone the line under the question is out of view. */}
                    {reason === tapped &&
                      (status === "saved" || status === "failed") && (
                        <Div
                          data-testid="cancel-saved"
                          className="shrink-0 pr-4 text-sm text-muted-foreground sm:pr-5"
                        >
                          {status === "saved" ? t("page.savedShort") : retry}
                        </Div>
                      )}
                  </Div>
                  {chosen && reason === CancellationReason.OTHER && (
                    <Div className="flex flex-wrap gap-2 px-4 pb-4 sm:px-5">
                      {MORE_REASONS.map((more) => (
                        <Choice
                          key={more}
                          chosen={answer.reasons.includes(more)}
                          onClick={() => toggle(more)}
                        >
                          {t(`reasons.${REASON_KEYS[more]}`)}
                        </Choice>
                      ))}
                    </Div>
                  )}
                  {chosen && reason === answer.reasons[0] && (
                    <FollowUp
                      {...viewer}
                      reason={reason}
                      cancellation={cancellation}
                      answer={answer}
                      onChange={change}
                      onType={type}
                      onLeave={() => typing.current && send(answer)}
                    />
                  )}
                </Div>
              );
            })}
          </Div>
        ))}
      </EarlyTaps>
      <PlanActions {...viewer} />
    </Div>
  );
}

/** Nobody has to wonder whether it worked: the first thing on the page. */
function CancelState({
  locale,
  cancellation,
}: Viewer & { cancellation: Cancellation }): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const plan = planName(cancellation.plan, locale);
  return (
    <Div
      data-testid="cancel-state"
      className="flex flex-col gap-1 border-b pb-6 sm:pb-8"
    >
      <P className="m-0 text-xl font-semibold leading-snug sm:text-2xl">
        {t("page.canceled", { plan })}
      </P>
      <P className="m-0 text-base leading-normal sm:text-lg">
        {cancellation.accessUntil
          ? t("page.until", {
              date: viewerDay(new Date(cancellation.accessUntil)),
            })
          : t("page.ended")}
      </P>
      {cancellation.mailed && (
        <P className="m-0 text-[15px] leading-normal text-muted-foreground">
          {t("page.mailed")}
        </P>
      )}
    </Div>
  );
}

function planName(plan: Cancellation["plan"], locale: CountryLanguage): string {
  return planNameOf({ plan }, locale) ?? "";
}

function Choice({
  chosen,
  onClick,
  note,
  children,
}: {
  chosen: boolean;
  onClick: () => void;
  /** Beside the name, quieter. */
  note?: string;
  children: string;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={chosen}
      onClick={onClick}
      className={cn(
        "h-auto min-h-11 max-w-full justify-start gap-3 whitespace-normal rounded-lg px-4 py-2 text-left text-[15px] font-normal",
        note && "w-full justify-between",
        chosen && "border-primary bg-primary/10 hover:bg-primary/15",
      )}
    >
      {children}
      {note && (
        <Span className="shrink-0 whitespace-nowrap text-muted-foreground">
          {note}
        </Span>
      )}
    </Button>
  );
}

/** One question that fits the first reason, and help where there is some. */
function FollowUp({
  locale,
  reason,
  cancellation,
  answer,
  onChange,
  onType,
  onLeave,
}: Viewer & {
  reason: AskedReason;
  cancellation: Cancellation;
  answer: Answer;
  onChange: (answer: Answer) => void;
  onType: (text: string) => void;
  onLeave: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const choices = choicesOf(reason, cancellation, locale);
  const priced = choices.filter(({ note }) => note);
  const others = choices.filter(({ note }) => !note);
  const chats = MODEL_QUESTIONS.includes(reason)
    ? cancellation.models.flatMap((model) =>
        answer.choices.includes(model.id) ? model.chats : [],
      )
    : [];
  const pick = (value: string): void => {
    const rest = answer.choices.filter((one) => one !== value);
    onChange({
      ...answer,
      choices:
        rest.length < answer.choices.length
          ? rest
          : takesOneChoice(reason)
            ? [value]
            : [...rest, value],
      threadId: null,
    });
  };
  const choice = ({ value, label, note }: Option): JSX.Element => (
    <Choice
      key={value}
      chosen={answer.choices.includes(value)}
      note={note}
      onClick={() => pick(value)}
    >
      {label}
    </Choice>
  );
  return (
    <Div
      data-testid="cancel-follow-up"
      className="flex flex-col gap-3 px-4 pb-4 sm:px-5 sm:pb-5"
    >
      <P className="m-0 text-base text-muted-foreground">
        {t(`ask.${REASON_KEYS[reason]}`)}
      </P>
      {priced.length > 0 && (
        <Div className="grid auto-rows-fr gap-2">{priced.map(choice)}</Div>
      )}
      {others.length > 0 && (
        <Div className="flex flex-wrap gap-2">{others.map(choice)}</Div>
      )}
      {chats.length > 0 && (
        <Div className="flex flex-col gap-2">
          <P className="m-0 text-[15px]">{t("page.readChat")}</P>
          {chats.map(({ id, title }) => (
            <Choice
              key={id}
              chosen={answer.threadId === id}
              onClick={() =>
                onChange({
                  ...answer,
                  threadId: answer.threadId === id ? null : id,
                })
              }
            >
              {title}
            </Choice>
          ))}
          <P className="m-0 text-sm text-muted-foreground">
            {t(answer.threadId ? "page.readChatYes" : "page.readChatNote")}
          </P>
        </Div>
      )}
      <Textarea
        value={answer.text}
        rows={2}
        maxLength={FOLLOW_UP_TEXT_MAX}
        placeholder={t("page.words")}
        aria-label={t("page.words")}
        data-testid="cancel-words"
        className="min-h-16 bg-background text-base"
        onChange={(event) => onType(event.target.value)}
        onBlur={onLeave}
      />
      {(answer.choices.length > 0 || answer.text.trim() !== "") &&
        (reason === CancellationReason.TOO_EXPENSIVE ? (
          <CostHelp
            locale={locale}
            cancellation={cancellation}
            choices={answer.choices}
          />
        ) : (
          <Help locale={locale} reason={reason} />
        ))}
    </Div>
  );
}

interface Option {
  value: string;
  label: string;
  note?: string;
}

function choicesOf(
  reason: AskedReason,
  { models, spent }: Cancellation,
  locale: CountryLanguage,
): Option[] {
  const { t } = scopedTranslation.scopedT(locale);
  if (MODEL_QUESTIONS.includes(reason)) {
    return models.map(({ id, name }) => ({ value: id, label: name }));
  }
  switch (reason) {
    case CancellationReason.TOO_EXPENSIVE:
      return [
        ...(spent?.models ?? []).map(({ id, name, creditsPerAnswer }) => ({
          value: id,
          label: name,
          note: formatAnswerPriceLabel(creditsPerAnswer, locale),
        })),
        // Only what they used; the mail link cannot know and asks for all.
        ...COST_CHOICES.filter(
          (key) =>
            key === "plan" || (spent ? key !== "answers" && spent[key] : true),
        ).map((key) => ({ value: key, label: t(`choice.${key}`) })),
      ];
    case CancellationReason.SWITCHING_SERVICE:
      return OTHER_AIS.map((name) => ({ value: name, label: name }));
    case CancellationReason.TECHNICAL_ISSUES:
    case CancellationReason.MISSING_FEATURES:
    case CancellationReason.MEDIA_QUALITY:
    case CancellationReason.UNUSED:
    case CancellationReason.JUST_TESTING:
    case CancellationReason.RENEWAL_ONLY:
      return CHOICES[reason].map((key) => ({
        value: key,
        label: t(`choice.${key}`),
      }));
    default:
      return [];
  }
}

const HELP_TEXT =
  "m-0 text-[15px] leading-normal text-muted-foreground" as const;

/** For each thing that was too expensive, what costs less, if anything does. */
function CostHelp({
  locale,
  cancellation: { plan, spent },
  choices,
}: {
  locale: CountryLanguage;
  cancellation: Cancellation;
  choices: readonly string[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const pricing = getPricingParams(usePriceLocale(locale));
  const lines = choices.flatMap((choice) => {
    if (choice === "plan") {
      return plan === SubscriptionPlan.SUBSCRIPTION
        ? t("help.free", {
            free: pricing.freeCreditsSignedIn,
            max: pricing.freeCreditsMax,
          })
        : t("help.smaller", {
            plan: planName(SubscriptionPlan.SUBSCRIPTION, locale),
            price: pricing.planPriceMin,
          });
    }
    const model = spent?.models.find(({ id }) => id === choice);
    return model?.cheaper
      ? t("help.cheaper", {
          other: model.cheaper.name,
          price: formatAnswerPriceLabel(model.cheaper.credits, locale),
          paid: formatAnswerCredits(model.creditsPerAnswer, locale),
        })
      : [];
  });
  return (
    <>
      {lines.map((line) => (
        <P key={line} data-testid="cancel-help" className={HELP_TEXT}>
          {line}
        </P>
      ))}
    </>
  );
}

/** Only what exists, said once, after the answer. */
function Help({
  locale,
  reason,
}: {
  locale: CountryLanguage;
  reason: AskedReason;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const pricing = getPricingParams(usePriceLocale(locale));
  const line = ((): { text: string; link?: { text: string; href: string } } => {
    switch (reason) {
      case CancellationReason.UNUSED:
      case CancellationReason.TAKING_BREAK:
      case CancellationReason.JUST_TESTING:
        return {
          text: t("help.free", {
            free: pricing.freeCreditsSignedIn,
            max: pricing.freeCreditsMax,
          }),
        };
      case CancellationReason.REFUSED:
        return {
          text: t("help.refusals"),
          link: {
            text: t("help.refusalsLink"),
            href: `/${locale}/story/refusal-index`,
          },
        };
      case CancellationReason.LOW_QUALITY:
      case CancellationReason.MEDIA_QUALITY:
        return {
          text: t("help.models"),
          link: { text: t("help.modelsLink"), href: `/${locale}/models` },
        };
      case CancellationReason.TECHNICAL_ISSUES:
      case CancellationReason.PAYMENT_TROUBLE:
        return {
          text: t("help.support"),
          link: {
            text: t("help.supportLink"),
            href: `/${locale}/help#contact`,
          },
        };
      case CancellationReason.RENEWAL_ONLY:
        return { text: t("help.renewal") };
      default:
        return { text: t("help.thanks") };
    }
  })();
  return (
    <P className={HELP_TEXT}>
      {line.text}
      {line.link && (
        <>
          {" "}
          <Link
            href={line.link.href}
            className="text-foreground underline underline-offset-4"
          >
            {line.link.text}
          </Link>
        </>
      )}
    </P>
  );
}

/** The way out, and the way back for a tap by mistake. */
function PlanActions({ locale, user, logger }: Viewer): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const subscription = useSubscription(logger, user, !user.isPublic).read?.data;
  return (
    <Div className="mt-8 flex flex-col gap-4 border-t pt-6 sm:mt-10 sm:flex-row sm:items-start sm:justify-between">
      <Button
        asChild
        variant="outline"
        className="h-auto min-h-12 whitespace-normal px-6 text-base"
      >
        <Link href={`/${locale}/subscription/overview`}>{t("page.close")}</Link>
      </Button>
      {subscription?.canKeep && (
        <KeepPlanButton
          locale={locale}
          user={user}
          logger={logger}
          subscription={subscription}
        />
      )}
    </Div>
  );
}

/** The plan runs: kept a moment ago, or never canceled. */
export function PlanNotCanceled({ locale, user, logger }: Viewer): JSX.Element {
  const viewerDay = useViewerDay(locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: plansT } = plansPageTranslation.scopedT(locale);
  const subscription = useSubscription(logger, user, !user.isPublic).read?.data;
  const plan = subscription && planNameOf(subscription, locale);
  return (
    <Div data-testid="cancel-none" className="flex flex-col items-start gap-6">
      <H1 className="m-0 text-3xl font-semibold tracking-tight text-balance md:text-5xl">
        {plan &&
        subscription.status === SubscriptionStatus.ACTIVE &&
        subscription.currentPeriodEnd
          ? plansT("member.kept", {
              plan,
              date: viewerDay(new Date(subscription.currentPeriodEnd)),
            })
          : t("page.notCanceled")}
      </H1>
      <Button asChild variant="outline" className="h-12 px-6 text-base">
        <Link href={`/${locale}/subscription/overview`}>
          {t("page.toAccount")}
        </Link>
      </Button>
    </Div>
  );
}

/** The survey, until the plan is kept after all. */
export function CancelAnswer(
  props: Parameters<typeof CancelSurvey>[0],
): JSX.Element {
  const { locale, user, logger, cancellation } = props;
  const subscription = useSubscription(logger, user, !user.isPublic).read?.data;
  const kept =
    cancellation.accessUntil !== null &&
    subscription?.status === SubscriptionStatus.ACTIVE &&
    subscription.cancelAtPeriodEnd === false &&
    !subscription.cancelAt;
  return kept ? (
    <PlanNotCanceled locale={locale} user={user} logger={logger} />
  ) : (
    <CancelSurvey {...props} />
  );
}

/** The same on the tool page. */
export function CancelAnswerWidget(): JSX.Element | null {
  const value = useWidgetValue<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  return value?.cancellation ? (
    <CancelAnswer
      key={value.cancellation.id}
      locale={locale}
      user={user}
      logger={logger}
      cancellation={value.cancellation}
    />
  ) : null;
}
