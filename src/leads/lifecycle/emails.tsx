/**
 * Lifecycle emails - one component for every journey step.
 *
 * Rendered in the regular branded transactional template (EmailTemplate: logo
 * header, footer, sender identification) like every other platform mail.
 * Body: greeting, a short intro, an optional list (prompts, what changed), one
 * paragraph, ONE primary call to action (secondaryCta is there for steps that
 * need a second), sign-off, optional P.S.; the opt-out line depends on the
 * mail type (see footerKind).
 *
 * Every number comes from config at render time: free-credit tiers
 * (products/constants), prices (getPricingParams, per locale/currency), model
 * counts (live model catalog), models added since the user's last chat (model
 * changelog filtered to models still offered), referral rate (referral/config).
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
import type { JSX } from "react";
import React from "react";

import { TicketImpact, ticketImpactCredits } from "@/contact/tickets/enum";
import { configScopedTranslation } from "@/env/i18n";
import { MODEL_CHANGELOG_EVENTS } from "@/generated/model-changelog";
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
import { REFERRAL_CONFIG } from "@/referral/config";

import type { LifecycleTemplateValue } from "./enum";
import { LifecycleTemplate } from "./enum";
import type { LifecycleT } from "./i18n";
import { scopedTranslation } from "./i18n";
import {
  NEW_MODELS_LISTED,
  OUT_OF_CREDITS_THRESHOLD,
  WHATS_NEW_AFTER_DAYS,
} from "./journeys";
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
  if (date.getUTCDate() === 1 && (language === "fr" || language === "it")) {
    // French and Italian write the first day of a month as an ordinal.
    const month = new Intl.DateTimeFormat(language, {
      month: "long",
      timeZone: "UTC",
    }).format(date);
    return language === "fr" ? `1er ${month}` : `1° ${month}`;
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
   * The account has spent credits or opened a thread. Signup day 1 and day 3
   * show first-message help instead when false (most signups never chat).
   */
  hasUsedChat: boolean;
  /** Pool drained (paid balance + this month's free credits below the threshold). */
  outOfCredits: boolean;
  /** Models added since the last chat (WHATS_NEW / WIN_BACK). */
  newModels: readonly NewChatModel[];
  /** Localized free-credit refill date (OUT_OF_CREDITS). */
  resetDate: string;
  /** May get a plain plans link (marketing consent or confirmed newsletter). */
  marketingOk: boolean;
  /** Localized end of the payment grace period (PAYMENT_FAILED). */
  graceDate: string;
  /**
   * Chat model the reader paid for most often (LAPSED_WINBACK), from credit
   * ledger usage rows only. Null/absent: no usage data, the mail stays generic.
   */
  mostUsedModel?: string | null;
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
    referralPercent: Math.round(REFERRAL_CONFIG.DIRECT_PERCENTAGE * 100),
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
  return `${baseUrl}/${locale}${path}?${query.toString()}`;
}

export interface LifecycleCopy {
  /** Stable id of the rendered variant (utm_campaign, previews, tests). */
  id: string;
  subject: string;
  preview: string;
  intro: string;
  items: CopyItem[];
  body: string;
  cta: CopyCta;
  secondaryCta: CopyCta | null;
  ps: string | null;
}

function tierLabel(t: LifecycleT, content: ModelChangelogContent): string {
  const labels: Record<ModelChangelogContent, () => string> = {
    mainstream: () => t("emails.tier.mainstream"),
    open: () => t("emails.tier.open"),
    uncensored: () => t("emails.tier.uncensored"),
  };
  return labels[content]();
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

function newModelItems(
  t: LifecycleT,
  models: readonly NewChatModel[],
): CopyItem[] {
  return models.map((model) => ({
    title: model.name,
    body: tierLabel(t, model.content),
  }));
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

/**
 * "P.S. Since your last visit we added 38 new models, including A, B and C."
 * Lists every model when there are at most NEW_MODELS_LISTED. Null when nothing new.
 */
function newsPs(
  t: LifecycleT,
  locale: CountryLanguage,
  models: readonly NewChatModel[],
  p: CopyParams,
): string | null {
  const featured = featuredNewModels(models);
  if (featured.length === 0) {
    return null;
  }
  const names = new Intl.ListFormat(getLanguageFromLocale(locale), {
    type: "conjunction",
  }).format(featured.map((m) => m.name));
  const params = { ...p, modelList: names };
  return models.length > featured.length
    ? t("emails.winBack.newsPs", params)
    : t("emails.winBack.newsPsAll", params);
}

/** Former payer: why to come back, from the real new-model data. Null when nothing new. */
function lapsedNews(
  t: LifecycleT,
  locale: CountryLanguage,
  models: readonly NewChatModel[],
  p: CopyParams,
): string | null {
  const featured = featuredNewModels(models);
  if (featured.length === 0) {
    return null;
  }
  const modelList = new Intl.ListFormat(getLanguageFromLocale(locale), {
    type: "conjunction",
  }).format(featured.map((m) => m.name));
  const params = { ...p, modelList };
  return models.length > featured.length
    ? t("emails.lapsedWinback.body", params)
    : t("emails.lapsedWinback.newsBodyAll", params);
}

/**
 * First-message help (FIRST_CHAT step 1, signup day 1 for non-users): three
 * questions on different topics. Each one is a link that opens a new chat with
 * the question in the composer and the uncensored model selected, so the
 * reader never copies anything.
 */
function firstChatPromptsCopy(
  id: string,
  t: LifecycleT,
  p: CopyParams,
): LifecycleCopy {
  const topics = ["politics", "religion", "satire"] as const;
  const items = topics.map((topic) => ({
    title: t(`emails.firstChatPrompts.${topic}Title`, p),
    body: t(`emails.firstChatPrompts.${topic}Prompt`, p),
    link: {
      path: PATH.chat,
      query: {
        q: t(`emails.firstChatPrompts.${topic}Query`, p),
        model: ChatModelId.UNCENSORED_LM_V1_2,
      },
    },
  }));
  return {
    id,
    subject: t("emails.firstChatPrompts.subject", p),
    preview: t("emails.firstChatPrompts.preview", p),
    intro: t("emails.firstChatPrompts.intro", p),
    items,
    body: t("emails.firstChatPrompts.body", p),
    cta: {
      text: t("emails.firstChatPrompts.cta", p),
      path: PATH.chat,
      query: items[0].link.query,
    },
    secondaryCta: null,
    ps: t("emails.firstChatPrompts.ps", p),
  };
}

/**
 * One spicy message that opens the chat (FIRST_CHAT step 2, signup day 3 for
 * non-users). Never a skills pitch: this reader has not sent a first message
 * yet. The CTA opens a new chat with the text in the composer and the
 * uncensored model selected (?q= / ?model=, see use-query-prefill). Template
 * and i18n keys keep the legacy "skills" name: renaming them would orphan
 * stored sends.
 */
function firstChatSkillsCopy(
  id: string,
  t: LifecycleT,
  p: CopyParams,
): LifecycleCopy {
  return {
    id,
    subject: t("emails.firstChatSkills.subject", p),
    preview: t("emails.firstChatSkills.preview", p),
    intro: t("emails.firstChatSkills.intro", p),
    items: [
      {
        title: t("emails.firstChatSkills.promptTitle", p),
        body: t("emails.firstChatSkills.promptBody", p),
      },
    ],
    body: t("emails.firstChatSkills.body", p),
    cta: {
      text: t("emails.firstChatSkills.cta", p),
      path: PATH.chat,
      query: {
        q: t("emails.firstChatSkills.prompt", p),
        model: ChatModelId.UNCENSORED_LM_V1_2,
      },
    },
    secondaryCta: null,
    ps: t("emails.firstChatSkills.ps", p),
  };
}

/**
 * Account notice, not a sales email: when credits come back, and the credits
 * page that already shows every option. Plans only as a plain link, and only
 * for people who opted into marketing.
 */
function outOfCreditsCopy(
  id: string,
  block: "outOfCredits" | "signupDay3Drained",
  t: LifecycleT,
  p: CopyParams,
  marketingOk: boolean,
): LifecycleCopy {
  return {
    id,
    subject: t(`emails.${block}.subject`, p),
    preview: t(`emails.${block}.preview`, p),
    intro: t(`emails.${block}.intro`, p),
    items: [],
    body: t(`emails.${block}.body`, p),
    cta: { text: t(`emails.${block}.cta`, p), path: PATH.account },
    secondaryCta: marketingOk
      ? { text: t(`emails.${block}.plansLink`, p), path: PATH.buy }
      : null,
    ps: t(`emails.${block}.ps`, p),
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
    newModelCount: ctx.newModels.length,
    newModelName: featuredNewModels(ctx.newModels)[0]?.name ?? "",
    newModelsPhrase: newModelsPhrase(t, locale, ctx.newModels.length),
  };
  // Feedback asks: the CTA opens a reply to support. Rewards follow the
  // ticket impact rules once the fix ships.
  const feedbackCta = (text: string): CopyCta => ({
    text,
    path: `mailto:${lifecycleReplyAddress(locale)}`,
  });
  switch (template) {
    case LifecycleTemplate.SIGNUP_DAY_1:
      // Most signups never send a first message: give them three to paste.
      if (!ctx.hasUsedChat) {
        return firstChatPromptsCopy("signup-day-1-first-chat", t, p);
      }
      return {
        id: "signup-day-1",
        subject: t("emails.signupDay1.subject", p),
        preview: t("emails.signupDay1.preview", p),
        intro: t("emails.signupDay1.intro", p),
        items: [],
        body: t("emails.signupDay1.body", p),
        cta: { text: t("emails.signupDay1.cta", p), path: PATH.chat },
        secondaryCta: null,
        ps: t("emails.signupDay1.ps", p),
      };
    case LifecycleTemplate.SIGNUP_DAY_3:
      // Drained in the first days: when credits come back beats a tip they cannot use.
      if (ctx.outOfCredits) {
        return outOfCreditsCopy(
          "signup-day-3-out-of-credits",
          "signupDay3Drained",
          t,
          p,
          ctx.marketingOk,
        );
      }
      if (!ctx.hasUsedChat) {
        return firstChatSkillsCopy("signup-day-3-spicy-prompt", t, p);
      }
      return {
        id: "signup-day-3",
        subject: t("emails.signupDay3.subject", p),
        preview: t("emails.signupDay3.preview", p),
        intro: t("emails.signupDay3.intro", p),
        items: [],
        body: t("emails.signupDay3.body", p),
        cta: { text: t("emails.signupDay3.cta", p), path: PATH.chat },
        secondaryCta: null,
        ps: t("emails.signupDay3.ps", p),
      };
    case LifecycleTemplate.SIGNUP_DAY_7:
      return {
        id: "signup-day-7",
        subject: t("emails.signupDay7.subject", p),
        preview: t("emails.signupDay7.preview", p),
        intro: t("emails.signupDay7.intro", p),
        items: [],
        body: t("emails.signupDay7.body", p),
        cta: { text: t("emails.signupDay7.cta", p), path: PATH.chat },
        secondaryCta: null,
        ps: t("emails.signupDay7.ps", p),
      };
    case LifecycleTemplate.FIRST_CHAT_PROMPTS:
      return firstChatPromptsCopy("first-chat-prompts", t, p);
    case LifecycleTemplate.FIRST_CHAT_SKILLS:
      return firstChatSkillsCopy("first-chat-spicy-prompt", t, p);
    case LifecycleTemplate.OUT_OF_CREDITS:
      return outOfCreditsCopy(
        "out-of-credits",
        "outOfCredits",
        t,
        p,
        ctx.marketingOk,
      );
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
        secondaryCta: null,
        ps: t("emails.paymentFailed.ps", p),
      };
    case LifecycleTemplate.CUSTOMER_LIKES:
      return {
        id: "customer-likes",
        subject: t("emails.customerLikes.subject", p),
        preview: t("emails.customerLikes.preview", p),
        intro: t("emails.customerLikes.intro", p),
        items: [
          {
            title: t("emails.customerLikes.likeTitle", p),
            body: t("emails.customerLikes.likeBody", p),
          },
          {
            title: t("emails.customerLikes.missingTitle", p),
            body: t("emails.customerLikes.missingBody", p),
          },
        ],
        body: t("emails.customerLikes.body", p),
        cta: feedbackCta(t("emails.customerLikes.cta", p)),
        secondaryCta: null,
        ps: null,
      };
    case LifecycleTemplate.CUSTOMER_BUILD_NEXT:
      return {
        id: "customer-build-next",
        subject: t("emails.customerBuildNext.subject", p),
        preview: t("emails.customerBuildNext.preview", p),
        intro: t("emails.customerBuildNext.intro", p),
        items: [],
        body: t("emails.customerBuildNext.body", p),
        cta: feedbackCta(t("emails.customerBuildNext.cta", p)),
        secondaryCta: null,
        ps: null,
      };
    case LifecycleTemplate.LAPSED_WINBACK:
      return {
        id: "lapsed-winback",
        subject: t("emails.lapsedWinback.subject", p),
        preview: t("emails.lapsedWinback.preview", p),
        intro: t("emails.lapsedWinback.intro", p),
        items: [],
        body: [
          ctx.mostUsedModel
            ? t("emails.lapsedWinback.usedModel", {
                ...p,
                usedModel: ctx.mostUsedModel,
              })
            : null,
          lapsedNews(t, locale, ctx.newModels, p),
        ]
          .filter((part): part is string => part !== null)
          .join(" "),
        cta: feedbackCta(t("emails.lapsedWinback.cta", p)),
        secondaryCta:
          ctx.newModels.length > 0
            ? {
                text: t("emails.lapsedWinback.secondaryCta", p),
                path: PATH.chat,
              }
            : null,
        ps: null,
      };
    case LifecycleTemplate.WHATS_NEW:
      if (ctx.newModels.length === 0) {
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
          secondaryCta: null,
          ps: null,
        };
      }
      const featured = featuredNewModels(ctx.newModels);
      const moreCount = ctx.newModels.length - featured.length;
      return {
        id: "whats-new",
        subject:
          ctx.newModels.length === 1 && featured.length === 1
            ? t("emails.whatsNew.subjectOne", p)
            : t("emails.whatsNew.subject", p),
        preview: t("emails.whatsNew.preview", p),
        intro:
          ctx.newModels.length === 1
            ? t("emails.whatsNew.introOne", p)
            : moreCount > 0
              ? t("emails.whatsNew.intro", p)
              : t("emails.whatsNew.introAll", p),
        items: newModelItems(t, featured),
        body:
          moreCount > 0
            ? t("emails.whatsNew.bodyMore", { ...p, moreCount })
            : t("emails.whatsNew.body", p),
        cta: { text: t("emails.whatsNew.cta", p), path: PATH.chat },
        secondaryCta: null,
        ps: null,
      };
    case LifecycleTemplate.WIN_BACK:
      return {
        id: "win-back",
        subject: t("emails.winBack.subject", p),
        preview: t("emails.winBack.preview", p),
        intro: t("emails.winBack.intro", p),
        items: [],
        body: t("emails.winBack.body", p),
        cta: feedbackCta(t("emails.winBack.cta", p)),
        secondaryCta: null,
        ps: newsPs(t, locale, ctx.newModels, p),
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
        secondaryCta: null,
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
        secondaryCta: null,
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

/** Context for a send: models added since the last chat, refill date. */
export function buildCopyContext(opts: {
  locale: CountryLanguage;
  now: Date;
  lastActiveAt: Date | null;
  currentIds: ReadonlySet<string> | null;
  marketingOk: boolean;
  graceEndsAt?: Date | null;
  /** Default true: only the signup series branches on it. */
  hasUsedChat?: boolean;
  outOfCredits?: boolean;
  mostUsedModel?: string | null;
}): LifecycleCopyContext {
  const since =
    opts.lastActiveAt ??
    new Date(opts.now.getTime() - WHATS_NEW_AFTER_DAYS * DAY_MS);
  return {
    hasUsedChat: opts.hasUsedChat ?? true,
    outOfCredits: opts.outOfCredits ?? false,
    newModels: newChatModelsSince(since, opts.currentIds),
    resetDate: formatFreeCreditResetDate(opts.now, opts.locale),
    marketingOk: opts.marketingOk,
    graceDate: opts.graceEndsAt
      ? formatFullDate(opts.graceEndsAt, opts.locale)
      : "",
    mostUsedModel: opts.mostUsedModel ?? null,
  };
}

export function buildUnsubscribeUrl(
  baseUrl: string,
  locale: CountryLanguage,
  email: string,
): string {
  return `${baseUrl}/${locale}/story/newsletter/unsubscribe/${encodeURIComponent(email)}`;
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
  [LifecycleTemplate.SIGNUP_DAY_1]: "account",
  [LifecycleTemplate.SIGNUP_DAY_3]: "account",
  [LifecycleTemplate.SIGNUP_DAY_7]: "account",
  [LifecycleTemplate.PAYMENT_FAILED]: "billing",
  [LifecycleTemplate.FIRST_CHAT_PROMPTS]: "account",
  [LifecycleTemplate.FIRST_CHAT_SKILLS]: "account",
  [LifecycleTemplate.OUT_OF_CREDITS]: "account",
  [LifecycleTemplate.CUSTOMER_LIKES]: "account",
  [LifecycleTemplate.CUSTOMER_BUILD_NEXT]: "account",
  [LifecycleTemplate.WHATS_NEW]: "marketing",
  [LifecycleTemplate.WIN_BACK]: "marketing",
  [LifecycleTemplate.LAPSED_WINBACK]: "marketing",
  [LifecycleTemplate.INVITE_SIGNUP]: "marketing",
  [LifecycleTemplate.INVITE_REMINDER]: "marketing",
};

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
        {name ? t("emails.greetingNamed", { name }) : t("emails.greeting")}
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
      {copy.body && <HumanText variant="body">{copy.body}</HumanText>}
      <HumanCTAButton
        href={ctaHref(copy.cta.path, locale, copy.id, "", copy.cta.query)}
        text={copy.cta.text}
        variant="brand"
        tracking={tracking}
      />
      {copy.secondaryCta && (
        <HumanCTAButton
          href={ctaHref(
            copy.secondaryCta.path,
            locale,
            copy.id,
            "",
            copy.secondaryCta.query,
          )}
          text={copy.secondaryCta.text}
          variant="secondary"
          align="center"
          tracking={tracking}
        />
      )}
      <HumanText variant="signature">
        <Text style={signatureLineStyle}>{t("emails.signoff")}</Text>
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
  /** Latest chat activity: models added after it are listed. */
  lastActiveAt: Date | null;
  /** Marketing consent or confirmed newsletter: may get a plain plans link. */
  marketingOk: boolean;
  /** PAYMENT_FAILED: end of the grace period. */
  graceEndsAt?: Date | null;
  /** Spent credits or opened a thread (default true). */
  hasUsedChat?: boolean;
  /** Pool drained below the out-of-credits threshold (default false). */
  outOfCredits?: boolean;
  /** LAPSED_WINBACK: most used chat model from ledger usage rows (null: generic). */
  mostUsedModel?: string | null;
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
    lastActiveAt: input.lastActiveAt,
    currentIds: catalog.currentIds,
    marketingOk: input.marketingOk,
    graceEndsAt: input.graceEndsAt ?? null,
    hasUsedChat: input.hasUsedChat,
    outOfCredits: input.outOfCredits,
    mostUsedModel: input.mostUsedModel,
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

  const greeting = input.name
    ? t("emails.greetingNamed", { name: input.name })
    : t("emails.greeting");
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
    ...(copy.secondaryCta
      ? [
          t("emails.ctaLine", {
            text: copy.secondaryCta.text,
            url: ctaHref(
              copy.secondaryCta.path,
              input.locale,
              copy.id,
              input.baseUrl,
              copy.secondaryCta.query,
            ),
          }),
        ]
      : []),
    t("emails.signoff"),
    ...(copy.ps ? [copy.ps] : []),
    footerKind(input.template) === "billing"
      ? t("emails.footerBilling")
      : footerKind(input.template) === "account"
        ? `${t("emails.footerAccount")} ${t("emails.footerAccountLink")}: ${unsubscribeUrl}`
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
