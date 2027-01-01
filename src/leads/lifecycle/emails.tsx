/**
 * Lifecycle emails - one component for every journey step.
 *
 * Rendered in the regular branded transactional template (EmailTemplate: logo
 * header, footer, sender identification) like every other platform mail.
 * Body: greeting, a short intro, an optional list (questions, what changed),
 * the text, ONE button, sign-off, optional P.S. Mails that ask for something
 * are signed by the founder, the others by the team; the opt-out line depends
 * on the mail type (see footerKind).
 *
 * Every number comes from config at render time: free-credit tiers
 * (products/constants), prices (getPricingParams, per locale/currency; a
 * running plan at its own renewal price, plan-copy-facts.ts), model counts
 * (live model catalog), models added since the last chat or the end of the plan
 * (model changelog filtered to models still offered), fixes (fixed-since.ts).
 * Copy is translated at send time in the recipient's locale.
 */

import "server-only";

import { render } from "@react-email/render";
import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import {
  type AgentEnvAvailability,
  getEnvAvailability,
} from "next-vibe/agent/availability/env-availability";
import { NEW_MESSAGE_ID } from "next-vibe/agent/chat/enum";
import {
  countOfferedChatModels,
  getCurrentChatModelIds,
} from "next-vibe/agent/models/all-models";
import type { ModelChangelogContent } from "next-vibe/agent/models/model-changelog/types";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import type { JSX } from "react";
import React from "react";

import { TicketImpact, ticketImpactCredits } from "@/contact/tickets/enum";
import { configScopedTranslation } from "@/env/i18n";
import { MODEL_CHANGELOG_EVENTS } from "@/generated/model-changelog";
import { mailGreeting } from "@/messenger/greeting/greeting";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { HumanCTAButton } from "@/messenger/providers/email/smtp-client/components/human_cta_button.email";
import { HumanText } from "@/messenger/providers/email/smtp-client/components/human_text.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import { TrackedLink } from "@/messenger/providers/email/smtp-client/components/tracked_link.email";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  FREE_CREDIT_ALLOWANCE,
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { getPricingParams } from "@/products/repository-client";
import { ONE_TIME_PLAN_DAYS } from "@/subscription/one-time-plan";

import type { LifecycleTemplateValue } from "./enum";
import { LifecycleTemplate } from "./enum";
import { fixedSince, type NoticeableFix } from "./fixed-since";
import type { LifecycleT } from "./i18n";
import { scopedTranslation } from "./i18n";
import {
  NEW_MODELS_LISTED,
  OUT_OF_CREDITS_THRESHOLD,
  WHATS_NEW_AFTER_DAYS,
} from "./journeys";
import type { PlanCopyFacts } from "./plan-copy-facts";
import { lifecycleReplyAddress } from "./reply-address";
import { LIFECYCLE_UTM_SOURCE } from "./utm";

/** Where each CTA points (path after /{locale}). */
const PATH = {
  chat: "/threads",
  incognito: `/threads/incognito/${NEW_MESSAGE_ID}`,
  buy: "/subscription/buy",
  account: "/subscription/overview",
  signup: "/user/signup",
} as const;

const DAY_MS = 86_400_000;

/** Live model counts. Passed in as props so the preview tool can render them too. */
export interface LifecycleModelCounts {
  modelCount: number;
  mainstreamCount: number;
  openCount: number;
  uncensoredCount: number;
}

export async function loadModelCounts(): Promise<LifecycleModelCounts> {
  return lifecycleModelCounts(await getEnvAvailability());
}

function lifecycleModelCounts(
  availability: AgentEnvAvailability,
): LifecycleModelCounts {
  const chat = countOfferedChatModels(false, availability, "all");
  return {
    modelCount: chat.total,
    mainstreamCount: chat.tiers.mainstream,
    openCount: chat.tiers.open,
    uncensoredCount: chat.tiers.uncensored,
  };
}

/** A chat model added after the user's last visit and still offered today. */
export interface NewChatModel {
  name: string;
  content: ModelChangelogContent;
}

/**
 * Chat models that landed after `since` (calendar day, UTC) and are still
 * offered, newest first, one entry per model. `currentIds` null = no
 * availability filter (email previews).
 */
export function newChatModelsSince(
  since: Date,
  currentIds: ReadonlySet<string> | null,
): NewChatModel[] {
  const sinceDay = since.toISOString().slice(0, 10);
  const seen = new Set<string>();
  const out: NewChatModel[] = [];
  for (const event of MODEL_CHANGELOG_EVENTS) {
    if (
      event.type !== "added" ||
      event.modelType !== "text" ||
      event.date <= sinceDay ||
      seen.has(event.modelId) ||
      (currentIds !== null && !currentIds.has(event.modelId))
    ) {
      continue;
    }
    seen.add(event.modelId);
    out.push({ name: event.name, content: event.content });
  }
  return out;
}

/** "December 1" / "1. Dezember" / "1er décembre": day + month in the reader's language (UTC). */
export function formatDayMonth(date: Date, locale: CountryLanguage): string {
  const language = getLanguageFromLocale(locale);
  // These languages write the first day of a month as an ordinal.
  if (date.getUTCDate() === 1) {
    const month = new Intl.DateTimeFormat(language, {
      month: "long",
      timeZone: "UTC",
    }).format(date);
    if (language === "fr") {
      return `1er ${month}`;
    }
    if (language === "it") {
      return `1° ${month}`;
    }
    if (language === "pt") {
      return `1º de ${month}`;
    }
  }
  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}

/** "30. Dezember 2026" / "December 30, 2026": full date in the reader's language (UTC). */
export function formatFullDate(date: Date, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(getLanguageFromLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** First day of next month (UTC), the free-credit refill date, in the reader's language. */
export function formatFreeCreditResetDate(
  now: Date,
  locale: CountryLanguage,
): string {
  return formatDayMonth(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)),
    locale,
  );
}

/** Per-recipient facts the copy needs beyond the global params. */
export interface LifecycleCopyContext {
  /**
   * The account has spent credits or opened a thread. The signup mails show
   * first-message help instead when false (most signups never chat).
   */
  hasUsedChat: boolean;
  /** Models added since the last chat, or since the plan ended. */
  newModels: readonly NewChatModel[];
  /** Fixes released since the plan ended. */
  fixes: readonly NoticeableFix[];
  /** Localized free-credit refill date (OUT_OF_CREDITS). */
  resetDate: string;
  /** Agreed to offers and has no plan: a service mail may name one. */
  mayOfferPlan: boolean;
  /** Localized end of the payment grace period (PAYMENT_FAILED). */
  graceDate: string;
  /** Localized last day of the plan (PLAN_*). */
  planEndDate: string;
  plan: Omit<PlanCopyFacts, "endsAt"> | null;
}

type CopyParams = Record<string, string | number>;

function copyParams(
  locale: CountryLanguage,
  counts: LifecycleModelCounts,
): CopyParams {
  const { t: configT } = configScopedTranslation.scopedT(locale);
  return {
    ...getPricingParams(locale),
    freeCreditsGuest: FREE_CREDIT_ALLOWANCE.guest,
    freeCreditsSignedIn: FREE_CREDIT_SIGNED_IN_TOTAL,
    freeCreditsNewsletterBonus: FREE_CREDIT_ALLOWANCE.newsletterBonus,
    freeCreditsMax: FREE_CREDIT_MAX_TOTAL,
    paidOnceDays: ONE_TIME_PLAN_DAYS,
    // Feedback rewards are paid per ticket by impact once the fix ships.
    feedbackBugCredits: ticketImpactCredits[TicketImpact.BUG],
    feedbackFeatureCredits: ticketImpactCredits[TicketImpact.FEATURE],
    outOfCreditsThreshold: OUT_OF_CREDITS_THRESHOLD,
    appName: configT("appName"),
    ...counts,
  };
}

interface CopyItem {
  title: string;
  body: string;
  /** Makes the body a link (e.g. a question that opens the chat prefilled). */
  link?: Pick<CopyCta, "path" | "query">;
  /** Larger title for the one number the mail is about (free credits). */
  highlight?: boolean;
}

interface CopyCta {
  text: string;
  /** App path after /{locale}, or an absolute mailto: link. */
  path: string;
  /** Extra query params (e.g. a composer prefill), added before the UTM tags. */
  query?: Record<string, string>;
}

/**
 * Full link for a CTA: app paths get the locale prefix and the mail's UTM tags
 * (utm_campaign = copy id, so /track records which mail was clicked); mailto
 * stays as is.
 */
function ctaHref(
  path: string,
  locale: CountryLanguage,
  copyId: string,
  baseUrl = "",
  extraQuery: Record<string, string> = {},
): string {
  if (path.startsWith("mailto:")) {
    return path;
  }
  const query = new URLSearchParams({
    ...extraQuery,
    utm_source: LIFECYCLE_UTM_SOURCE,
    utm_medium: "email",
    utm_campaign: copyId,
  });
  return publicLink(`${path}?${query.toString()}`, {
    origin: baseUrl || undefined,
    reader: locale,
  });
}

export interface LifecycleCopy {
  /** Stable id of the rendered variant (utm_campaign, previews, tests). */
  id: string;
  subject: string;
  preview: string;
  intro: string;
  items: CopyItem[];
  /** Paragraphs separated by an empty line. */
  body: string;
  cta: CopyCta;
  /** Who signs: the founder in the first person, or the team. */
  signedBy: "founder" | "team";
  ps: string | null;
}

/**
 * Model families readers recognize. A mail names a new model only when its
 * name starts with one of these and names no second family: fine-tunes such
 * as "DeepSeek V4 Pro Qwen3.5 9B Heretic" read like two glued names.
 */
const WELL_KNOWN_FAMILIES = [
  "claude",
  "deepseek",
  "gemini",
  "gemma",
  "glm",
  "gpt",
  "grok",
  "kimi",
  "llama",
  "minimax",
  "mistral",
  "qwen",
] as const;
/** Longer names are variant ids ("Gemma 4 26B Uncensored TEE"), not names. */
const MAX_LISTED_NAME_WORDS = 4;
/** Hosting and quantization tags: catalog ids, meaningless to a reader. */
const VARIANT_TAGS = new Set(["tee", "fp4", "fp8", "awq", "gguf"]);

function familyOf(word: string): string | null {
  const lower = word.toLowerCase();
  return WELL_KNOWN_FAMILIES.find((family) => lower.startsWith(family)) ?? null;
}

/**
 * Up to NEW_MODELS_LISTED new models a reader recognizes, newest first, one
 * per family. The rest are only counted.
 */
export function featuredNewModels(
  models: readonly NewChatModel[],
): NewChatModel[] {
  const families = new Set<string>();
  const out: NewChatModel[] = [];
  for (const model of models) {
    const words = model.name.split(/\s+/);
    const family = familyOf(words[0] ?? "");
    const otherFamily = words.slice(1).some((word) => familyOf(word));
    if (
      !family ||
      otherFamily ||
      model.name.includes("(") ||
      words.some((word) => VARIANT_TAGS.has(word.toLowerCase())) ||
      words.length > MAX_LISTED_NAME_WORDS ||
      families.has(family)
    ) {
      continue;
    }
    families.add(family);
    out.push(model);
    if (out.length === NEW_MODELS_LISTED) {
      break;
    }
  }
  return out;
}

/** "new model" / "new models" in the reader's plural form (pl has few/many). */
function newModelsPhrase(
  t: LifecycleT,
  locale: CountryLanguage,
  count: number,
): string {
  switch (new Intl.PluralRules(getLanguageFromLocale(locale)).select(count)) {
    case "one":
      return t("emails.newModels.one");
    case "few":
      return t("emails.newModels.few");
    case "many":
      return t("emails.newModels.many");
    default:
      return t("emails.newModels.other");
  }
}

/** The names of the new models, as a list in the reader's language. */
function modelNames(
  locale: CountryLanguage,
  models: readonly NewChatModel[],
): string {
  return new Intl.ListFormat(getLanguageFromLocale(locale), {
    type: "conjunction",
  }).format(models.map((model) => model.name));
}

/** The blocks of a mail in the founder's voice: intro, text, one button. */
type FounderBlock =
  | "outOfCreditsPlan"
  | "freeRegular"
  | "planCancelled"
  | "planCancelledEarly"
  | "planEndsSoon"
  | "planEndedLast"
  | "customerFirstWeek"
  | "customerBuildNext"
  | "winBack";

function founderCopy(
  id: string,
  block: FounderBlock,
  target: Omit<CopyCta, "text">,
  t: LifecycleT,
  p: CopyParams,
): LifecycleCopy {
  return {
    id,
    subject: t(`emails.${block}.subject`, p),
    preview: t(`emails.${block}.preview`, p),
    intro: t(`emails.${block}.intro`, p),
    items: [],
    body: t(`emails.${block}.body`, p),
    cta: { text: t(`emails.${block}.cta`, p), ...target },
    signedBy: "founder",
    ps: null,
  };
}

/** What changed since the plan ended: noticeable fixes, then new models. */
function planEndedNewsCopy(
  t: LifecycleT,
  locale: CountryLanguage,
  p: CopyParams,
  ctx: LifecycleCopyContext,
): LifecycleCopy {
  const featured = featuredNewModels(ctx.newModels);
  const fixTexts: Record<NoticeableFix, () => string> = {
    lostMessage: () => t("emails.planEndedNews.fixes.lostMessage"),
    brokenAnswer: () => t("emails.planEndedNews.fixes.brokenAnswer"),
  };
  const named = { ...p, modelList: modelNames(locale, featured) };
  const items: CopyItem[] = [
    ...(ctx.fixes.length
      ? [
          {
            title: t("emails.planEndedNews.fixedTitle"),
            body: ctx.fixes.map((fix) => fixTexts[fix]()).join(" "),
          },
        ]
      : []),
    ...(featured.length
      ? [
          {
            title: `${ctx.newModels.length} ${p.newModelsPhrase}`,
            body:
              ctx.newModels.length > featured.length
                ? t("emails.planEndedNews.modelsBody", named)
                : t("emails.planEndedNews.modelsBodyAll", named),
          },
        ]
      : []),
  ];
  const news = items.length > 0;
  return {
    id: "plan-ended-news",
    subject: t("emails.planEndedNews.subject", p),
    preview: t("emails.planEndedNews.preview", p),
    intro: news
      ? t("emails.planEndedNews.intro", p)
      : t("emails.planEndedNews.introNothing", p),
    items,
    body: news
      ? t("emails.planEndedNews.body", p)
      : t("emails.planEndedNews.bodyNothing", p),
    cta: { text: t("emails.planEndedNews.cta", p), path: PATH.buy },
    signedBy: "founder",
    ps: null,
  };
}

/** Asks to stay; the price only when this reader's own is certain. */
function planEndsSoonCopy(
  t: LifecycleT,
  p: CopyParams,
  plan: LifecycleCopyContext["plan"],
): LifecycleCopy {
  const paidOnce = plan?.paidOnce === true;
  const copy = founderCopy(
    paidOnce ? "plan-ends-soon-paid-once" : "plan-ends-soon",
    "planEndsSoon",
    { path: paidOnce ? PATH.buy : PATH.account },
    t,
    p,
  );
  if (paidOnce) {
    copy.subject = t("emails.planEndsSoon.subjectPaidOnce", p);
    copy.preview = t("emails.planEndsSoon.previewPaidOnce", p);
    copy.cta.text = t("emails.planEndsSoon.ctaPaidOnce", p);
  }
  if (!plan?.monthlyPrice) {
    return copy;
  }
  const price = paidOnce
    ? t("emails.planEndsSoon.pricePaidOnce", p)
    : t("emails.planEndsSoon.price", p);
  return { ...copy, body: `${copy.body}\n\n${price}` };
}

/**
 * First signup mail for someone who has not chatted yet: three questions on
 * different topics. Each one is a link that opens a new chat with
 * the question in the composer and the uncensored model selected, so the
 * reader never copies anything.
 */
function firstQuestionsCopy(t: LifecycleT, p: CopyParams): LifecycleCopy {
  const topics = ["politics", "religion", "satire"] as const;
  const items = topics.map((topic) => ({
    title: t(`emails.firstQuestions.${topic}Title`, p),
    body: t(`emails.firstQuestions.${topic}Prompt`, p),
    link: {
      path: PATH.chat,
      query: {
        q: t(`emails.firstQuestions.${topic}Query`, p),
        model: ChatModelId.UNCENSORED_LM_V1_2,
      },
    },
  }));
  return {
    id: "signup-day-1-first-chat",
    subject: t("emails.firstQuestions.subject", p),
    preview: t("emails.firstQuestions.preview", p),
    intro: t("emails.firstQuestions.intro", p),
    items,
    body: t("emails.firstQuestions.body", p),
    cta: {
      text: t("emails.firstQuestions.cta", p),
      path: PATH.chat,
      query: items[0].link.query,
    },
    signedBy: "team",
    ps: t("emails.firstQuestions.ps", p),
  };
}

/**
 * Second signup mail for someone who has not chatted yet: one spicy message.
 * Never a skills pitch: this reader has not sent a first message. The button
 * opens a new chat with the text in the composer and the uncensored model
 * selected (?q= / ?model=, see use-query-prefill).
 */
function firstMessageCopy(t: LifecycleT, p: CopyParams): LifecycleCopy {
  return {
    id: "signup-day-3-spicy-prompt",
    subject: t("emails.firstMessage.subject", p),
    preview: t("emails.firstMessage.preview", p),
    intro: t("emails.firstMessage.intro", p),
    items: [
      {
        title: t("emails.firstMessage.promptTitle", p),
        body: t("emails.firstMessage.promptBody", p),
      },
    ],
    body: t("emails.firstMessage.body", p),
    cta: {
      text: t("emails.firstMessage.cta", p),
      path: PATH.chat,
      query: {
        q: t("emails.firstMessage.prompt", p),
        model: ChatModelId.UNCENSORED_LM_V1_2,
      },
    },
    signedBy: "team",
    ps: t("emails.firstMessage.ps", p),
  };
}

/**
 * Without consent to offers this is an account notice: when credits come back,
 * and the page that shows them.
 */
function outOfCreditsCopy(
  t: LifecycleT,
  p: CopyParams,
  mayOfferPlan: boolean,
): LifecycleCopy {
  if (mayOfferPlan) {
    return founderCopy(
      "out-of-credits-plan",
      "outOfCreditsPlan",
      { path: PATH.buy },
      t,
      p,
    );
  }
  return {
    id: "out-of-credits",
    subject: t("emails.outOfCredits.subject", p),
    preview: t("emails.outOfCredits.preview", p),
    intro: t("emails.outOfCredits.intro", p),
    items: [],
    body: t("emails.outOfCredits.body", p),
    cta: { text: t("emails.outOfCredits.cta", p), path: PATH.account },
    signedBy: "team",
    ps: t("emails.outOfCredits.ps", p),
  };
}

function buildCopy(
  t: LifecycleT,
  locale: CountryLanguage,
  template: typeof LifecycleTemplateValue,
  base: CopyParams,
  ctx: LifecycleCopyContext,
): LifecycleCopy {
  const p: CopyParams = {
    ...base,
    resetDate: ctx.resetDate,
    graceDate: ctx.graceDate,
    planEndDate: ctx.planEndDate,
    monthlyPrice: ctx.plan?.monthlyPrice ?? "",
    newModelsPhrase: newModelsPhrase(t, locale, ctx.newModels.length),
  };
  // Feedback asks: the CTA opens a reply to support. Rewards follow the
  // ticket impact rules once the fix ships.
  const reply = { path: `mailto:${lifecycleReplyAddress(locale)}` };
  switch (template) {
    // The ids of the signup mails name the day they were first written for;
    // they stay, so clicks keep adding up per text.
    case LifecycleTemplate.SIGNUP_FIRST:
      // Most signups never send a first message: give them three to click.
      if (!ctx.hasUsedChat) {
        return firstQuestionsCopy(t, p);
      }
      return {
        id: "signup-day-1",
        subject: t("emails.signupFirst.subject", p),
        preview: t("emails.signupFirst.preview", p),
        intro: t("emails.signupFirst.intro", p),
        items: [],
        body: t("emails.signupFirst.body", p),
        cta: { text: t("emails.signupFirst.cta", p), path: PATH.chat },
        signedBy: "team",
        ps: t("emails.signupFirst.ps", p),
      };
    case LifecycleTemplate.SIGNUP_SECOND:
      if (!ctx.hasUsedChat) {
        return firstMessageCopy(t, p);
      }
      return {
        id: "signup-day-3",
        subject: t("emails.signupSecond.subject", p),
        preview: t("emails.signupSecond.preview", p),
        intro: t("emails.signupSecond.intro", p),
        items: [],
        body: t("emails.signupSecond.body", p),
        cta: { text: t("emails.signupSecond.cta", p), path: PATH.chat },
        signedBy: "team",
        ps: t("emails.signupSecond.ps", p),
      };
    case LifecycleTemplate.SIGNUP_LAST:
      return {
        id: "signup-day-7",
        subject: t("emails.signupLast.subject", p),
        preview: t("emails.signupLast.preview", p),
        intro: t("emails.signupLast.intro", p),
        items: [],
        body: t("emails.signupLast.body", p),
        cta: { text: t("emails.signupLast.cta", p), path: PATH.chat },
        signedBy: "team",
        ps: t("emails.signupLast.ps", p),
      };
    case LifecycleTemplate.OUT_OF_CREDITS:
      return outOfCreditsCopy(t, p, ctx.mayOfferPlan);
    case LifecycleTemplate.FREE_REGULAR:
      return founderCopy(
        "free-regular",
        "freeRegular",
        { path: PATH.buy },
        t,
        p,
      );
    case LifecycleTemplate.PLAN_CANCELLED:
      return ctx.plan?.cancelledEarly
        ? founderCopy(
            "plan-cancelled-early",
            "planCancelledEarly",
            { path: PATH.chat },
            t,
            p,
          )
        : founderCopy("plan-cancelled", "planCancelled", reply, t, p);
    case LifecycleTemplate.PLAN_ENDS_SOON:
      return planEndsSoonCopy(t, p, ctx.plan);
    case LifecycleTemplate.PLAN_ENDED_NEWS:
      return planEndedNewsCopy(t, locale, p, ctx);
    case LifecycleTemplate.PLAN_ENDED_LAST:
      return founderCopy(
        "plan-ended-last",
        "planEndedLast",
        { path: PATH.buy },
        t,
        p,
      );
    case LifecycleTemplate.CUSTOMER_FIRST_WEEK:
      return founderCopy(
        "customer-first-week",
        "customerFirstWeek",
        reply,
        t,
        p,
      );
    case LifecycleTemplate.CUSTOMER_BUILD_NEXT:
      return founderCopy(
        "customer-build-next",
        "customerBuildNext",
        reply,
        t,
        p,
      );
    case LifecycleTemplate.WIN_BACK:
      return founderCopy("win-back", "winBack", reply, t, p);
    case LifecycleTemplate.PAYMENT_FAILED:
      return {
        id: "payment-failed",
        subject: t("emails.paymentFailed.subject", p),
        preview: t("emails.paymentFailed.preview", p),
        intro: t("emails.paymentFailed.intro", p),
        items: [
          {
            title: t("emails.paymentFailed.optionsTitle", p),
            body: t("emails.paymentFailed.optionsBody", p),
          },
        ],
        body: t("emails.paymentFailed.body", p),
        cta: { text: t("emails.paymentFailed.cta", p), path: PATH.account },
        signedBy: "team",
        ps: t("emails.paymentFailed.ps", p),
      };
    case LifecycleTemplate.WHATS_NEW:
      const featured = featuredNewModels(ctx.newModels);
      // Only an uncensored model may be sold as one that answers everything.
      const uncensored = featured.find(
        (model) => model.content === "uncensored",
      );
      const lead = uncensored ?? featured[0];
      if (!lead) {
        return {
          id: "whats-new-quiet",
          subject: t("emails.whatsNewQuiet.subject", p),
          preview: t("emails.whatsNewQuiet.preview", p),
          intro: t("emails.whatsNewQuiet.intro", p),
          items: [
            {
              title: t("emails.whatsNewQuiet.compareTitle", p),
              body: t("emails.whatsNewQuiet.compareBody", p),
            },
          ],
          body: t("emails.whatsNewQuiet.body", p),
          cta: { text: t("emails.whatsNewQuiet.cta", p), path: PATH.incognito },
          signedBy: "team",
          ps: null,
        };
      }
      const others = featured.filter((model) => model !== lead);
      const named = {
        ...p,
        newModelName: lead.name,
        modelList: modelNames(locale, others),
      };
      return {
        id: "whats-new-two-weeks",
        subject: uncensored
          ? t("emails.whatsNew.subjectUncensored", named)
          : t("emails.whatsNew.subject", named),
        preview: t("emails.whatsNew.preview", p),
        intro: t("emails.whatsNew.intro", p),
        items: [
          {
            title: lead.name,
            body: uncensored
              ? t("emails.whatsNew.itemUncensored", named)
              : t("emails.whatsNew.item", named),
          },
        ],
        body: others.length ? t("emails.whatsNew.alsoNew", named) : "",
        cta: { text: t("emails.whatsNew.cta", p), path: PATH.chat },
        signedBy: "founder",
        ps: null,
      };
    case LifecycleTemplate.INVITE_SIGNUP:
      return {
        id: "invite-signup",
        subject: t("emails.inviteSignup.subject", p),
        preview: t("emails.inviteSignup.preview", p),
        intro: t("emails.inviteSignup.intro", p),
        items: [
          {
            title: t("emails.inviteSignup.itemTitle", p),
            body: t("emails.inviteSignup.itemBody", p),
            highlight: true,
          },
        ],
        body: t("emails.inviteSignup.body", p),
        cta: { text: t("emails.inviteSignup.cta", p), path: PATH.signup },
        signedBy: "team",
        ps: null,
      };
    case LifecycleTemplate.INVITE_REMINDER:
      return {
        id: "invite-reminder",
        subject: t("emails.inviteReminder.subject", p),
        preview: t("emails.inviteReminder.preview", p),
        intro: t("emails.inviteReminder.intro", p),
        items: [
          {
            title: t("emails.inviteReminder.itemTitle", p),
            body: t("emails.inviteReminder.itemBody", p),
            highlight: true,
          },
        ],
        body: t("emails.inviteReminder.body", p),
        cta: { text: t("emails.inviteReminder.cta", p), path: PATH.signup },
        signedBy: "team",
        ps: t("emails.inviteReminder.ps", p),
      };
  }
  const exhaustive: never = template;
  return exhaustive;
}

export function getLifecycleCopy(
  template: typeof LifecycleTemplateValue,
  locale: CountryLanguage,
  counts: LifecycleModelCounts,
  ctx: LifecycleCopyContext,
): LifecycleCopy {
  const { t } = scopedTranslation.scopedT(locale);
  return buildCopy(t, locale, template, copyParams(locale, counts), ctx);
}

/** Context for a send: what is new for this reader, and their dates. */
export function buildCopyContext(opts: {
  locale: CountryLanguage;
  now: Date;
  /** Models and fixes after this day are news. Null: the last two weeks. */
  newsSince: Date | null;
  currentIds: ReadonlySet<string> | null;
  mayOfferPlan: boolean;
  graceEndsAt?: Date | null;
  /** Default true: only the signup series branches on it. */
  hasUsedChat?: boolean;
  plan?: PlanCopyFacts | null;
}): LifecycleCopyContext {
  const since =
    opts.newsSince ??
    new Date(opts.now.getTime() - WHATS_NEW_AFTER_DAYS * DAY_MS);
  return {
    hasUsedChat: opts.hasUsedChat ?? true,
    newModels: newChatModelsSince(since, opts.currentIds),
    fixes: fixedSince(since),
    resetDate: formatFreeCreditResetDate(opts.now, opts.locale),
    mayOfferPlan: opts.mayOfferPlan,
    graceDate: opts.graceEndsAt
      ? formatFullDate(opts.graceEndsAt, opts.locale)
      : "",
    planEndDate: opts.plan ? formatDayMonth(opts.plan.endsAt, opts.locale) : "",
    plan: opts.plan ?? null,
  };
}

export function buildUnsubscribeUrl(
  baseUrl: string,
  locale: CountryLanguage,
  email: string,
): string {
  return publicLink(
    `/story/newsletter/unsubscribe/${encodeURIComponent(email)}`,
    { origin: baseUrl, reader: locale },
  );
}

const itemTitleStyle = {
  fontSize: "16px",
  color: "#111827",
  fontWeight: "bold" as const,
  margin: "0 0 4px 0",
};
const itemTitleHighlightStyle = { ...itemTitleStyle, fontSize: "22px" };
const itemLinkStyle = { color: "#2563eb", textDecoration: "underline" };
const itemBodyStyle = {
  fontSize: "16px",
  color: "#374151",
  margin: "0",
  lineHeight: "1.6",
};
/** Inherit the signature block's look; one line per element, no gap. */
const signatureLineStyle = {
  margin: "0",
  fontSize: "inherit",
  lineHeight: "inherit",
  color: "inherit",
};
const itemStyle = {
  borderLeft: "3px solid #e5e7eb",
  padding: "2px 0 2px 14px",
  margin: "0 0 16px 0",
};

export interface LifecycleEmailProps {
  template: typeof LifecycleTemplateValue;
  locale: CountryLanguage;
  recipientEmail: string;
  name: string | null;
  counts: LifecycleModelCounts;
  context: LifecycleCopyContext;
  tracking: TrackingContext;
}

/** The whole email body. Shared by the sender and the email preview registry (email.tsx). */
type FooterKind = "account" | "marketing" | "billing";

/**
 * Footer per mail type: account mails (help, check-ins) say why the user gets
 * them and offer "stop these emails"; marketing mails keep the newsletter
 * unsubscribe line; billing notices carry no opt-out (they are not optional).
 */
const FOOTER_KIND: Record<typeof LifecycleTemplateValue, FooterKind> = {
  [LifecycleTemplate.SIGNUP_FIRST]: "account",
  [LifecycleTemplate.SIGNUP_SECOND]: "account",
  [LifecycleTemplate.SIGNUP_LAST]: "account",
  [LifecycleTemplate.OUT_OF_CREDITS]: "account",
  [LifecycleTemplate.FREE_REGULAR]: "marketing",
  [LifecycleTemplate.WHATS_NEW]: "marketing",
  [LifecycleTemplate.WIN_BACK]: "marketing",
  [LifecycleTemplate.PAYMENT_FAILED]: "billing",
  [LifecycleTemplate.CUSTOMER_FIRST_WEEK]: "account",
  [LifecycleTemplate.CUSTOMER_BUILD_NEXT]: "account",
  [LifecycleTemplate.PLAN_CANCELLED]: "account",
  [LifecycleTemplate.PLAN_ENDS_SOON]: "marketing",
  [LifecycleTemplate.PLAN_ENDED_NEWS]: "marketing",
  [LifecycleTemplate.PLAN_ENDED_LAST]: "marketing",
  [LifecycleTemplate.INVITE_SIGNUP]: "marketing",
  [LifecycleTemplate.INVITE_REMINDER]: "marketing",
};

function paragraphsOf(text: string): string[] {
  return text.split("\n\n").filter(Boolean);
}

function footerKind(template: typeof LifecycleTemplateValue): FooterKind {
  return FOOTER_KIND[template];
}

export function LifecycleEmail({
  template,
  locale,
  recipientEmail,
  name,
  counts,
  context,
  tracking,
}: LifecycleEmailProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const copy = getLifecycleCopy(template, locale, counts, context);
  const unsubscribeUrl = buildUnsubscribeUrl(
    tracking.baseUrl,
    locale,
    recipientEmail,
  );
  const footer = footerKind(template);
  return (
    <EmailTemplate
      title={copy.subject}
      previewText={copy.preview}
      locale={locale}
      recipientEmail={recipientEmail}
      tracking={tracking}
      feedbackEmail={lifecycleReplyAddress(locale)}
      optOut={{
        unsubscribeUrl: footer === "billing" ? null : unsubscribeUrl,
        text:
          footer === "billing"
            ? t("emails.footerBilling")
            : footer === "account"
              ? t("emails.footerAccount")
              : undefined,
        linkText:
          footer === "account" ? t("emails.footerAccountLink") : undefined,
      }}
    >
      <HumanText variant="greeting">
        <MailGreeting locale={locale} tone="hi" name={name} />
      </HumanText>
      <HumanText variant="body">{copy.intro}</HumanText>
      {copy.items.map((item) => (
        <Section key={item.title} style={itemStyle}>
          <Text
            style={item.highlight ? itemTitleHighlightStyle : itemTitleStyle}
          >
            {item.title}
          </Text>
          <Text style={itemBodyStyle}>
            {item.link ? (
              <TrackedLink
                href={ctaHref(
                  item.link.path,
                  locale,
                  copy.id,
                  "",
                  item.link.query,
                )}
                tracking={tracking}
                style={itemLinkStyle}
              >
                {item.body}
              </TrackedLink>
            ) : (
              item.body
            )}
          </Text>
        </Section>
      ))}
      {paragraphsOf(copy.body).map((paragraph) => (
        <HumanText key={paragraph} variant="body">
          {paragraph}
        </HumanText>
      ))}
      <HumanCTAButton
        href={ctaHref(copy.cta.path, locale, copy.id, "", copy.cta.query)}
        text={copy.cta.text}
        variant="brand"
        tracking={tracking}
      />
      <HumanText variant="signature">
        <Text style={signatureLineStyle}>
          {copy.signedBy === "founder"
            ? t("emails.signoffFounder")
            : t("emails.signoff")}
        </Text>
      </HumanText>
      {copy.ps && <HumanText variant="ps">{copy.ps}</HumanText>}
    </EmailTemplate>
  );
}

export interface RenderLifecycleEmailInput {
  template: typeof LifecycleTemplateValue;
  locale: CountryLanguage;
  email: string;
  leadId: string | null;
  userId: string | null;
  name: string | null;
  baseUrl: string;
  /** Latest chat activity: models added after it are news, unless a plan ended. */
  lastActiveAt: Date | null;
  /** Agreed to offers and has no plan. */
  mayOfferPlan: boolean;
  /** PAYMENT_FAILED: end of the grace period. */
  graceEndsAt?: Date | null;
  /** Spent credits or opened a thread (default true). */
  hasUsedChat?: boolean;
  /** The reader's own plan, when it will end or has ended. */
  plan?: PlanCopyFacts | null;
  now: Date;
  /** Optional: reuse counts across a run. Loaded live when absent. */
  counts?: LifecycleModelCounts;
}

export interface RenderedLifecycleEmail {
  subject: string;
  html: string;
  text: string;
  /** null for billing notices: no opt-out link or List-Unsubscribe header. */
  unsubscribeUrl: string | null;
  ctaUrl: string;
  senderName: string;
}

async function loadLifecycleCatalog(counts?: LifecycleModelCounts): Promise<{
  counts: LifecycleModelCounts;
  currentIds: Set<string>;
}> {
  const availability = await getEnvAvailability();
  return {
    counts: counts ?? lifecycleModelCounts(availability),
    currentIds: getCurrentChatModelIds(false, availability),
  };
}

/** Load one fresh catalog lazily for a delivery run. */
export function createLifecycleEmailRenderer(): typeof renderLifecycleEmail {
  let catalog: ReturnType<typeof loadLifecycleCatalog> | undefined;
  return async (input) => {
    catalog ??= loadLifecycleCatalog().catch((error) => {
      catalog = undefined;
      return Promise.reject(error);
    });
    return renderWithCatalog(input, await catalog);
  };
}

export async function renderLifecycleEmail(
  input: RenderLifecycleEmailInput,
): Promise<RenderedLifecycleEmail> {
  return renderWithCatalog(input, await loadLifecycleCatalog(input.counts));
}

async function renderWithCatalog(
  input: RenderLifecycleEmailInput,
  catalog: Awaited<ReturnType<typeof loadLifecycleCatalog>>,
): Promise<RenderedLifecycleEmail> {
  const { t } = scopedTranslation.scopedT(input.locale);
  const counts = input.counts ?? catalog.counts;
  const context = buildCopyContext({
    locale: input.locale,
    now: input.now,
    newsSince: input.plan?.endsAt ?? input.lastActiveAt,
    currentIds: catalog.currentIds,
    mayOfferPlan: input.mayOfferPlan,
    graceEndsAt: input.graceEndsAt ?? null,
    hasUsedChat: input.hasUsedChat,
    plan: input.plan,
  });
  const copy = getLifecycleCopy(input.template, input.locale, counts, context);
  const tracking = createTrackingContext(
    input.locale,
    input.leadId ?? undefined,
    input.userId ?? undefined,
    undefined,
    input.baseUrl,
  );
  const unsubscribeUrl = buildUnsubscribeUrl(
    input.baseUrl,
    input.locale,
    input.email,
  );
  const ctaUrl = ctaHref(
    copy.cta.path,
    input.locale,
    copy.id,
    input.baseUrl,
    copy.cta.query,
  );

  const html = await render(
    <LifecycleEmail
      template={input.template}
      locale={input.locale}
      recipientEmail={input.email}
      name={input.name}
      counts={counts}
      context={context}
      tracking={tracking}
    />,
  );

  const greeting = mailGreeting(input.locale, "hi", input.name);
  const text = [
    greeting,
    copy.intro,
    ...copy.items.map((item) =>
      item.link
        ? `${item.title}\n${item.body}\n${ctaHref(item.link.path, input.locale, copy.id, input.baseUrl, item.link.query)}`
        : `${item.title}\n${item.body}`,
    ),
    ...(copy.body ? [copy.body] : []),
    t("emails.ctaLine", { text: copy.cta.text, url: ctaUrl }),
    copy.signedBy === "founder"
      ? t("emails.signoffFounder")
      : t("emails.signoff"),
    ...(copy.ps ? [copy.ps] : []),
    footerKind(input.template) === "billing"
      ? t("emails.footerBilling")
      : footerKind(input.template) === "account"
        ? `${t("emails.footerAccount")} ${t("emails.ctaLine", { text: t("emails.footerAccountLink"), url: unsubscribeUrl })}`
        : `${t("emails.unsubscribeText")} ${unsubscribeUrl}`,
  ].join("\n\n");

  return {
    subject: copy.subject,
    html,
    text,
    unsubscribeUrl:
      footerKind(input.template) === "billing" ? null : unsubscribeUrl,
    ctaUrl,
    senderName: t("emails.senderName"),
  };
}
