/**
 * /llms.txt and /llms-full.txt (llmstxt.org): a Markdown map of the public
 * site for AI crawlers and assistants. Every number is read from its source
 * at request time (model registry + env availability, products, free-credit
 * constants, referral config), so the file never drifts from the pages.
 */

import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation as studioTranslation } from "next-vibe/agent/media/media-studio/i18n";
import { formatContextWindow } from "next-vibe/agent/models/limits/context-window";
import { formatModelCountClaim } from "next-vibe/agent/models/model-count-docs/model-count-claim";
import { scopedTranslation as modelsTranslation } from "next-vibe/agent/models/public-catalog/i18n";
import {
  listModelFacts,
  type ModelFacts,
} from "next-vibe/agent/models/public-catalog/model-facts";
import {
  formatNumber,
  tierName,
} from "next-vibe/agent/models/public-catalog/model-format";
import { listMediaFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import {
  firstParagraph,
  PRIORITY_SKILL_IDS,
} from "next-vibe/agent/skills/[id]/landing/seo-titles";
import { scopedTranslation as skillsScopedTranslation } from "next-vibe/agent/skills/i18n";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as keyFactsTranslation } from "@/_pages/(unbottled)/story/_shared/key-facts/i18n";
import type { KeyFactId } from "@/_pages/(unbottled)/story/_shared/key-facts/key-facts";
import { buildKeyFacts } from "@/_pages/(unbottled)/story/_shared/key-facts/key-facts-loader";
import { scopedTranslation as abliteratedChatTranslation } from "@/_pages/(unbottled)/story/abliterated-ai-chat/i18n";
import { skillCards } from "@/_pages/(unbottled)/story/blog/guide-cards";
import { listBlogPostCards } from "@/_pages/(unbottled)/story/blog/posts-cards";
import { UNCENSORED_AI_FAQ_PATH } from "@/_pages/(unbottled)/story/blog/topics";
import {
  COMPARE_HUB_PATH,
  PLATFORMS,
  VERSUS_KEYS,
  versusPath,
} from "@/_pages/(unbottled)/story/compare/_shared/platforms";
import { buildUsFacts } from "@/_pages/(unbottled)/story/compare/_shared/us-facts";
import { scopedTranslation as compareScopedTranslation } from "@/_pages/(unbottled)/story/compare/i18n";
import { scopedTranslation as securityTranslation } from "@/_pages/(unbottled)/story/security/i18n";
import { scopedTranslation as selfHostTranslation } from "@/_pages/(unbottled)/story/self-host/i18n";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "@/_pages/(unbottled)/story/self-host/subscription-path";
import { scopedTranslation as uncensoredChatTranslation } from "@/_pages/(unbottled)/story/uncensored-ai/i18n";
import {
  FAQ_ANCHORS,
  listFaqAnswers,
  type QuestionId,
} from "@/_pages/(unbottled)/story/uncensored-ai-faq/faq-data";
import { buildUncensoredFaqData } from "@/_pages/(unbottled)/story/uncensored-ai-faq/faq-loader";
import { scopedTranslation as faqTranslation } from "@/_pages/(unbottled)/story/uncensored-ai-faq/i18n";
import { buildPublicApiBaseUrl } from "@/api-keys/coding-tools";
import type { AnswerAverages } from "@/credits/answer-averages";
import { readAnswerAverages } from "@/credits/answer-averages-repository";
import { listDiaryEntries } from "@/diary/entries";
import { scopedTranslation as diaryTranslation } from "@/diary/i18n";
import { DIARY_PATH, diaryEntryPath } from "@/diary/paths";
import { toDescription } from "@/diary/text";
import { FOUNDED_YEAR, GITHUB_REPO_URL } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import {
  FREE_CREDIT_ALLOWANCE,
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { formatCreditPrice } from "@/products/credit-money";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  ProductIds,
  productsRepository,
} from "@/products/platform-products";
import { REFERRAL_CONFIG } from "@/referral/config";
import { sitemapLocales } from "@/seo/sitemap/build-sitemap";
import { CHAT_MESSAGE_PRICE_REFERENCE } from "@/vibe/agent/models/models";

import { scopedTranslation } from "./i18n";

const SITE_LANGUAGE_CODES = [
  "en",
  "de",
  "pl",
  "fr",
  "it",
  "es",
  "sk",
  "hi",
  "pt",
  "id",
] as const;

type SiteLanguageCode = (typeof SITE_LANGUAGE_CODES)[number];

/** Newest diary days in the guide; the overview has the rest. */
const DIARY_DAYS_LISTED = 10;

export type LlmsTxtVariant = "short" | "full";

/** Locale a bare /llms.txt is written in: the generic English site. */
export function defaultLlmsLocale(): CountryLanguage {
  return (
    sitemapLocales().find((locale) => locale.endsWith("-GLOBAL")) ??
    defaultLocale
  );
}

/**
 * `?locale=de-DE` picks another site locale, `?locale=fr` (bare language,
 * any casing) the site locale of that language; anything else is ignored.
 */
export function resolveLlmsLocale(requested: string | null): CountryLanguage {
  const wanted = (requested ?? "").trim().replaceAll("_", "-").toLowerCase();
  if (!wanted) {
    return defaultLlmsLocale();
  }
  const locales = sitemapLocales();
  const exact = locales.find((locale) => locale.toLowerCase() === wanted);
  if (exact) {
    return exact;
  }
  const language = wanted.split("-")[0];
  const sameLanguage = locales.filter(
    (locale) => locale.split("-")[0] === language,
  );
  return (
    sameLanguage.find((locale) => locale.endsWith("-GLOBAL")) ??
    sameLanguage[0] ??
    defaultLlmsLocale()
  );
}

/** "$5.00" -> "$5", "5,00 €" -> "5 €". */
function wholePrice(formatted: string): string {
  return formatted.replace(/[.,]00(?=\D*$)/, "");
}

function link(label: string, url: string, description?: string): string {
  return description === undefined
    ? `- [${label}](${url})`
    : `- [${label}](${url}): ${description}`;
}

export async function buildLlmsTxt(
  locale: CountryLanguage,
  variant: LlmsTxtVariant,
  averages: AnswerAverages | null = null,
): Promise<string> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const { t: productT } = productsScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const base = configT("websiteUrl").replace(/\/+$/, "");
  // Assistants pass these addresses on to people, so the main document has no
  // locale in them. A crawler sends no language: from a translated document it
  // would land on the English page, so there and in the language list the
  // locale stays.
  const page = (path: string, pageLocale?: CountryLanguage): string =>
    pageLocale === undefined && locale === defaultLlmsLocale()
      ? publicLink(path, { origin: base })
      : `${base}/${pageLocale ?? locale}${path}`;

  const availability = await getEnvAvailability();
  const allChat = listModelFacts(availability);
  const siteFacts = buildUsFacts(locale, availability, allChat);
  const {
    catalogChatCount: modelCount,
    catalogChatLabCount: providerCount,
    modelCount: currentCount,
    mainstream,
    open,
    uncensored,
    mediaCount,
  } = siteFacts;
  const modelCountClaim = formatModelCountClaim(modelCount);
  const legacyCount = modelCount - currentCount;

  const products = productsRepository.getProducts(locale);
  const subscription = products[ProductIds.SUBSCRIPTION];
  const pack = products[ProductIds.CREDIT_PACK];
  const price = (amount: number, currency: typeof pack.currency): string =>
    wholePrice(formatCurrency(amount, currency, locale));
  const faqData = buildUncensoredFaqData(locale, siteFacts, allChat);
  const keyFacts = buildKeyFacts(locale, siteFacts);
  const { t: modelsT } = modelsTranslation.scopedT(locale);
  const replyPrice = (model: {
    id: string;
    creditsPerMessage: number;
  }): string => {
    const average = averages?.[model.id];
    const short = `${modelsT("plans.shortReply")} (${modelsT(
      "related.perMessage",
      {
        credits: formatCreditPrice(model.creditsPerMessage, locale),
      },
    )})`;
    return average === undefined
      ? short
      : `${short}. ${modelsT("plans.averagePrice", { credits: formatNumber(average, locale) })}`;
  };
  const { t: keyFactsT } = keyFactsTranslation.scopedT(locale);
  const planTiers = getSubscriptionTiers(locale);

  const yearlyPlans = planTiers.flatMap((tier) =>
    tier.yearlyPriceLabel === null
      ? []
      : t("facts.yearlyPlanItem", {
          name: productT(tier.name),
          price: tier.yearlyPriceLabel,
        }),
  );

  const facts = [
    t("facts.models", {
      modelCount,
      currentCount,
      legacyCount,
      providerCount,
      mainstream,
      open,
      uncensored,
      mediaCount,
    }),
    t("facts.free", {
      guest: FREE_CREDIT_ALLOWANCE.guest,
      signedIn: FREE_CREDIT_SIGNED_IN_TOTAL,
      max: FREE_CREDIT_MAX_TOTAL,
    }),
    t("facts.guestChat", {
      guest: FREE_CREDIT_ALLOWANCE.guest,
      url: page("/story/uncensored-ai"),
    }),
    t("facts.imageGeneration", {
      url: page("/story/blog/uncensored-ai-image-generator"),
    }),
    t("facts.videoGeneration", {
      url: page("/story/blog/uncensored-ai-video-generator"),
    }),
    t("facts.paid", {
      plans: planTiers
        .map((tier) =>
          t("facts.planItem", {
            name: productT(tier.name),
            price: tier.priceLabel,
            credits: tier.creditsLabel,
          }),
        )
        .join(", "),
      packPrice: price(pack.price, pack.currency),
      packCredits: pack.credits,
    }),
    ...(yearlyPlans.length > 0
      ? [t("facts.yearly", { plans: yearlyPlans.join(", ") })]
      : []),
    t("facts.credit", {
      creditValue: formatCurrency(
        pack.price / pack.credits,
        pack.currency,
        locale,
      ),
    }),
    t("facts.api", {
      apiBaseUrl: buildPublicApiBaseUrl(base, locale),
      mediaCount,
      subPrice: price(subscription.price, subscription.currency),
    }),
    t("facts.uncensored"),
    t("facts.consent", { appName }),
    ...(faqData.models.length > 0
      ? [
          t("facts.uncensoredLineup", {
            count: faqData.models.length,
            models: faqData.models
              .map((model) =>
                t("facts.lineupItem", {
                  name: model.name.trim(),
                  url: page(`/models/${model.slug}`),
                  replyPrice: replyPrice(model),
                }),
              )
              .join(", "),
          }),
        ]
      : []),
    t("facts.openSource", { repoUrl: GITHUB_REPO_URL }),
    t("facts.founded", { foundedYear: FOUNDED_YEAR }),
    t("facts.selfHost", { url: page("/story/self-host") }),
    t("facts.referral", {
      direct: Math.round(REFERRAL_CONFIG.DIRECT_PERCENTAGE * 100),
      upline: Math.round(REFERRAL_CONFIG.UPLINE_PERCENTAGE * 100),
      levels: REFERRAL_CONFIG.MAX_UPLINE_LEVELS,
      minPayout: wholePrice(
        formatCurrency(REFERRAL_CONFIG.MIN_PAYOUT_CENTS / 100, "USD", locale),
      ),
    }),
    t("facts.languages", {
      en: page("/story", resolveLlmsLocale("en")),
      de: page("/story", resolveLlmsLocale("de")),
      pl: page("/story", resolveLlmsLocale("pl")),
      fr: page("/story", resolveLlmsLocale("fr")),
      it: page("/story", resolveLlmsLocale("it")),
      es: page("/story", resolveLlmsLocale("es")),
      sk: page("/story", resolveLlmsLocale("sk")),
      hi: page("/story", resolveLlmsLocale("hi")),
      pt: page("/story", resolveLlmsLocale("pt")),
      id: page("/story", resolveLlmsLocale("id")),
    }),
  ];

  const { t: studioT } = studioTranslation.scopedT(locale);
  const { t: chatT } = uncensoredChatTranslation.scopedT(locale);
  const { t: abliteratedT } = abliteratedChatTranslation.scopedT(locale);
  const { t: securityT } = securityTranslation.scopedT(locale);
  const { t: faqT } = faqTranslation.scopedT(locale);
  const { t: selfHostT } = selfHostTranslation.scopedT(locale);
  const faqUrl = page(UNCENSORED_AI_FAQ_PATH);
  const faqAnswerUrl = (id: QuestionId): string =>
    `${faqUrl}#${FAQ_ANCHORS[id]}`;
  const keyFactSources: Record<
    KeyFactId,
    readonly [label: string, url: string][]
  > = {
    what: [[t("pages.models"), page("/models")]],
    filter: [[chatT("title"), page("/story/uncensored-ai")]],
    kinds: [[faqT("abliterated.q"), faqAnswerUrl("abliterated")]],
    free: [[faqT("free.q"), faqAnswerUrl("free")]],
    plans: [[t("pages.pricing"), page("/subscription/overview")]],
    packs: [[faqT("price.q"), faqAnswerUrl("price")]],
    api: [[t("pages.api"), page("/docs/api#access")]],
    payment: [[faqT("payment.q"), faqAnswerUrl("payment")]],
    privacy: [[faqT("privacy.q"), faqAnswerUrl("privacy")]],
    openSource: [
      [t("optional.about"), page("/story/about-us")],
      [faqT("selfHost.q"), faqAnswerUrl("selfHost")],
    ],
  };
  const answers = listFaqAnswers(faqData).map(
    ({ anchor, question, answer }) =>
      `### ${question}\n\n${answer} [${t("answers.more")}](${faqUrl}#${anchor})`,
  );
  const pages = [
    link(faqT("linkLabel"), faqUrl, faqT("card")),
    link(chatT("title"), page("/story/uncensored-ai"), chatT("description")),
    link(
      abliteratedT("title"),
      page("/story/abliterated-ai-chat"),
      abliteratedT("description"),
    ),
    link(t("pages.home"), page("/story"), t("pages.homeDesc")),
    link(t("pages.models"), page("/models"), t("pages.modelsDesc")),
    link(
      t("pages.modelsCompare"),
      page("/models/compare"),
      t("pages.modelsCompareDesc"),
    ),
    link(
      t("pages.modelsChangelog"),
      page("/models/changelog"),
      t("pages.modelsChangelogDesc"),
    ),
    link(
      t("pages.pricing"),
      page("/subscription/overview"),
      t("pages.pricingDesc", { planCount: planTiers.length }),
    ),
    link(t("pages.api"), page("/docs/api"), t("pages.apiDesc")),
    link(
      studioT("studio"),
      page("/media-studio"),
      studioT("hub.metaDescription"),
    ),
    ...CREATE_KINDS.map((kind) =>
      link(
        studioT(`kinds.${kind}.title`),
        page(`/media-studio/${kind}`),
        studioT(`kinds.${kind}.metaDescription`),
      ),
    ),
    link(t("pages.blog"), page("/story/blog"), t("pages.blogDesc")),
    link(t("pages.partners"), page("/story/partners"), t("pages.partnersDesc")),
    link(t("pages.earn"), page("/story/earn"), t("pages.earnDesc")),
    link(
      t("pages.selfHost"),
      page("/story/self-host"),
      selfHostT("meta.description", { appName }),
    ),
    link(
      selfHostT("subscriptionGuide.meta.title"),
      page(AI_SUBSCRIPTION_GUIDE_PATH),
      selfHostT("subscriptionGuide.meta.description"),
    ),
    link(t("pages.business"), page("/story/business"), t("pages.businessDesc")),
    link(
      t("pages.framework"),
      page("/story/framework"),
      t("pages.frameworkDesc", { appName }),
    ),
    link(
      t("pages.refusalIndex"),
      page("/story/refusal-index"),
      t("pages.refusalIndexDesc"),
    ),
    link(t("pages.skills"), page("/skills"), t("pages.skillsDesc")),
    link(t("pages.help"), page("/help"), t("pages.helpDesc")),
  ];

  const posts = listBlogPostCards(locale).map((card) =>
    link(card.title, page(card.path), card.excerpt),
  );

  const { t: diaryT } = diaryTranslation.scopedT(locale);
  const diary = [
    link(
      diaryT("page.title"),
      page(DIARY_PATH),
      diaryT("page.metaDescription", { appName }),
    ),
    ...listDiaryEntries(locale)
      .slice(0, DIARY_DAYS_LISTED)
      .map((entry) =>
        link(
          entry.title,
          page(diaryEntryPath(entry.date)),
          toDescription(entry.body),
        ),
      ),
  ];

  const { t: skillsT } = skillsScopedTranslation.scopedT(locale);
  const specializedAgents = [
    ...skillCards(locale, PRIORITY_SKILL_IDS).map((card) =>
      link(card.title, page(card.path), card.excerpt),
    ),
    link(
      skillsT("skills.researcher.name"),
      page("/skill/researcher"),
      firstParagraph(skillsT("skills.researcher.description")),
    ),
  ];

  const { t: compareT } = compareScopedTranslation.scopedT(locale);
  const comparisons = [
    link(
      compareT("links.hub"),
      page(COMPARE_HUB_PATH),
      compareT("links.hubDesc"),
    ),
    ...VERSUS_KEYS.map((key) =>
      link(
        compareT("links.versus", { appName, name: PLATFORMS[key].name }),
        page(versusPath(key)),
      ),
    ),
  ];

  const localeQuery = locale === defaultLlmsLocale() ? "" : `?locale=${locale}`;
  const optional = [
    ...(variant === "short"
      ? [
          link(
            t("optional.full"),
            `${base}/llms-full.txt${localeQuery}`,
            t("optional.fullDesc"),
          ),
        ]
      : []),
    link(
      t("optional.sitemap"),
      `${base}/sitemap.xml`,
      t("optional.sitemapDesc"),
    ),
    link(t("optional.about"), page("/story/about-us")),
    link(securityT("title"), page("/story/security")),
    link(t("optional.privacy"), page("/story/privacy-policy")),
    link(t("optional.terms"), page("/story/terms-of-service")),
    link(t("optional.imprint"), page("/story/imprint")),
  ];

  const localizedHubs = SITE_LANGUAGE_CODES.map((code: SiteLanguageCode) => {
    const targetLocale = resolveLlmsLocale(code);
    return t("languages.row", {
      name: t(`languages.names.${code}`),
      locale: targetLocale,
      homeLabel: t("pages.home"),
      homeUrl: page("/story", targetLocale),
      hubLabel: t("languages.uncensoredHub"),
      hubUrl: page("/story/uncensored-ai", targetLocale),
      llmsUrl: `${base}/llms.txt?locale=${targetLocale}`,
    });
  });

  const sections: string[] = [
    `# ${appName}`,
    `> ${t("summary", { appName, modelCountClaim, providerCount })}`,
    t("intro"),
    `## ${keyFactsT("heading", { appName, count: keyFacts.length })}`,
    keyFacts
      .map(({ id, text }, index) => {
        const sources = keyFactSources[id]
          .map(([label, url]) => `[${label}](${url})`)
          .join(" ");
        return `${index + 1}. ${text} ${sources}`;
      })
      .join("\n"),
    `## ${t("facts.heading")}`,
    facts.map((fact) => `- ${fact}`).join("\n"),
    `## ${t("languages.heading")}`,
    localizedHubs.map((row) => `- ${row}`).join("\n"),
    `## ${t("answers.heading")}`,
    t("answers.intro"),
    ...answers,
    `## ${t("pages.heading")}`,
    pages.join("\n"),
    `## ${t("skills.heading")}`,
    t("skills.intro", { url: page("/skills") }),
    specializedAgents.join("\n"),
    `## ${t("compare.heading")}`,
    comparisons.join("\n"),
    `## ${t("blog.heading")}`,
    posts.join("\n"),
    `## ${diaryT("page.title")}`,
    diary.join("\n"),
  ];

  if (variant === "full") {
    const chatLink = (model: ModelFacts): string =>
      link(
        model.name.trim(),
        page(`/models/${model.slug}`),
        t("full.chatLine", {
          lab: model.labName,
          tier: tierName(model.content, locale),
          context: formatContextWindow(model.contextWindow, locale),
          replyPrice: replyPrice(model),
        }),
      );
    const currentChat = allChat.filter((model) => !model.isLegacy);
    const legacyChat = allChat.filter((model) => model.isLegacy);
    const media = listMediaFacts(availability)
      .filter((model) => !model.isLegacy)
      .map((model) =>
        link(
          model.name.trim(),
          page(`/models/${model.slug}`),
          t("full.mediaLine", {
            lab: model.labName,
            type: t(`full.mediaTypes.${model.type}`),
          }),
        ),
      );
    sections.push(
      `## ${t("full.chatHeading")}`,
      t("full.chatIntro", {
        inputTokens: formatContextWindow(
          CHAT_MESSAGE_PRICE_REFERENCE.inputTokens,
          locale,
        ),
        outputTokens: formatContextWindow(
          CHAT_MESSAGE_PRICE_REFERENCE.outputTokens,
          locale,
        ),
      }),
      currentChat.map(chatLink).join("\n"),
      `### ${t("full.legacyHeading")}`,
      legacyChat
        .map((model) =>
          model.successor === null
            ? chatLink(model)
            : `${chatLink(model)}; ${t("full.legacySuccessor", { successor: model.successor.name.trim() })}`,
        )
        .join("\n"),
      `## ${t("full.mediaHeading")}`,
      media.join("\n"),
    );
  }

  sections.push(`## ${t("optional.heading")}`, optional.join("\n"));
  return `${sections.join("\n\n")}\n`;
}

/** Shared runtime input and rendering for both language-model guides. */
export async function readLlmsDocument(
  requestedLocale: string | undefined,
  variant: LlmsTxtVariant,
): Promise<string> {
  const locale = resolveLlmsLocale(requestedLocale ?? null);
  const averages = await readAnswerAverages(
    createEndpointLogger(false, locale),
  );
  return buildLlmsTxt(locale, variant, averages);
}
