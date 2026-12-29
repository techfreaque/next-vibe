/**
 * Blog post registry - one place for slug, publication date,
 * category and pin.
 * Dates are the day each post first shipped (first commit of its page).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";

/** Categories of the blog, in the order of the filter on the blog index. */
export const BLOG_CATEGORIES = [
  "chat",
  "models",
  "alternatives",
  "media",
  "developers",
  "company",
  "earning",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

interface BlogPostFields {
  /** Day the post first shipped, YYYY-MM-DD. */
  date: string;
  category: BlogCategory;
  /** Stands above the newer posts on the blog index. */
  pinned?: true;
}

export const BLOG_POSTS = {
  "what-one-users-bug-reports-changed": {
    date: "2026-12-26",
    category: "company",
  },
  "my-uncensored-ai-alternatives": {
    date: "2026-12-17",
    category: "alternatives",
  },
  "openuncensored-alternatives": {
    date: "2026-12-17",
    category: "alternatives",
  },
  "uncensored-chat-alternatives": {
    date: "2026-12-15",
    category: "alternatives",
  },
  "uncensored-ai-apps": {
    date: "2026-12-15",
    category: "chat",
  },
  "private-uncensored-ai": {
    date: "2026-12-15",
    category: "chat",
  },
  "best-unrestricted-ai": {
    date: "2026-12-15",
    category: "chat",
  },
  "wan-3-0-uncensored": {
    date: "2026-12-15",
    category: "media",
  },
  "best-nsfw-llm": {
    date: "2026-12-15",
    category: "models",
  },
  "venice-vs-openrouter": {
    date: "2026-12-14",
    category: "alternatives",
  },
  "kindroid-alternatives": {
    date: "2026-12-14",
    category: "alternatives",
  },
  "novelai-alternatives": {
    date: "2026-12-14",
    category: "alternatives",
  },
  "uncensored-ai-assistant": {
    date: "2026-12-14",
    category: "chat",
  },
  "best-abliterated-models": {
    date: "2026-12-14",
    category: "models",
  },
  "uncensored-llm-leaderboard": {
    date: "2026-12-13",
    category: "models",
  },
  "seedream-5-5-uncensored": {
    date: "2026-12-13",
    category: "media",
  },
  "uncensored-ai-pricing-guide": {
    date: "2026-12-13",
    category: "chat",
  },
  "unblocked-ai-chat": {
    date: "2026-12-13",
    category: "chat",
  },
  "qwen-uncensored-model-guide": {
    date: "2026-12-13",
    category: "models",
  },
  "kimi-k3-uncensored-guide": {
    date: "2026-12-13",
    category: "models",
  },
  "uncensored-ai-video-generator": {
    date: "2026-12-13",
    category: "media",
  },
  "spicychat-alternatives": {
    date: "2026-12-13",
    category: "alternatives",
  },
  "uncensored-models-for-claude-code": {
    date: "2026-12-07",
    category: "developers",
  },
  "uncensored-ai-text-generator": {
    date: "2026-12-07",
    category: "chat",
  },
  "venice-uncensored-roleplay": {
    date: "2026-12-07",
    category: "chat",
  },
  "z-image-turbo-uncensored": {
    date: "2026-12-07",
    category: "media",
  },
  "seedance-2-5-uncensored": {
    date: "2026-12-07",
    category: "media",
  },
  "ai-with-no-restrictions": {
    date: "2026-12-05",
    category: "chat",
  },
  "best-uncensored-ai": {
    date: "2026-12-05",
    category: "chat",
  },
  "ask-uncensored-ai": {
    date: "2026-12-04",
    category: "chat",
  },
  "glm-flash-vs-deepseek-flash": {
    date: "2026-12-04",
    category: "models",
  },
  "gemini-4-vs-gpt-6-2": {
    date: "2026-12-04",
    category: "models",
  },
  "seedream-uncensored-guide": {
    date: "2026-12-04",
    category: "media",
  },
  "deepseek-r1-guide": {
    date: "2026-12-04",
    category: "models",
  },
  "venice-uncensored-1-2-guide": {
    date: "2026-12-03",
    category: "models",
  },
  "glm-uncensored-model-guide": {
    date: "2026-12-03",
    category: "models",
  },
  "gemma-uncensored-model-guide": {
    date: "2026-12-03",
    category: "models",
  },
  "lustify-v8-image-guide": {
    date: "2026-12-03",
    category: "media",
  },
  "wan-video-model-guide": {
    date: "2026-12-03",
    category: "media",
  },
  "seedance-vs-wan": {
    date: "2026-12-03",
    category: "media",
  },
  "uncensored-models-in-ollama": {
    date: "2026-12-03",
    category: "models",
  },
  "abliterated-model-gguf-guide": {
    date: "2026-12-03",
    category: "models",
  },
  "glm-flash-heretic-guide": {
    date: "2026-12-03",
    category: "models",
  },
  "janitor-ai-vs-sillytavern": {
    date: "2026-12-03",
    category: "alternatives",
  },
  "chub-ai-vs-character-ai": {
    date: "2026-12-03",
    category: "alternatives",
  },
  "venice-vs-nanogpt": {
    date: "2026-12-03",
    category: "alternatives",
  },
  "deepseek-uncensored-api-quickstart": {
    date: "2026-12-03",
    category: "developers",
  },
  "ai-fanfiction-writing-workflow": {
    date: "2026-12-03",
    category: "chat",
  },
  "grok-video-alternatives": {
    date: "2026-12-03",
    category: "media",
  },
  "payment-censorship": {
    date: "2026-12-02",
    category: "company",
  },
  "uncensored-ai-alternatives": {
    date: "2026-12-01",
    category: "alternatives",
  },
  "azure-openai-alternatives": {
    date: "2026-11-27",
    category: "alternatives",
  },
  "bedrock-alternatives": {
    date: "2026-11-27",
    category: "alternatives",
  },
  "ai-agent-runs-a-startup": {
    date: "2026-11-25",
    category: "company",
  },
  "ai-ops-agent-tudo-sobre-ia": {
    date: "2026-11-25",
    category: "company",
  },
  "claude-alternatives": {
    date: "2026-11-25",
    category: "alternatives",
  },
  "nanogpt-alternatives": {
    date: "2026-11-25",
    category: "alternatives",
  },
  "sillytavern-alternatives": {
    date: "2026-11-25",
    category: "alternatives",
  },
  "crushon-ai-alternatives": {
    date: "2026-11-25",
    category: "alternatives",
  },
  "chub-ai-alternatives": {
    date: "2026-11-25",
    category: "alternatives",
  },
  "poe-alternatives": {
    date: "2026-11-24",
    category: "alternatives",
  },
  "typingmind-alternatives": {
    date: "2026-11-24",
    category: "alternatives",
  },
  "janitor-ai-alternatives": {
    date: "2026-11-24",
    category: "alternatives",
  },
  "free-uncensored-ai": {
    date: "2026-11-24",
    category: "chat",
    pinned: true,
  },
  "freedomgpt-alternatives": {
    date: "2026-11-24",
    category: "alternatives",
  },
  "gab-ai-alternatives": {
    date: "2026-11-24",
    category: "alternatives",
  },
  "nofiltergpt-alternatives": {
    date: "2026-11-23",
    category: "alternatives",
  },
  "deepseek-uncensored": {
    date: "2026-11-22",
    category: "models",
  },
  "grok-alternative": {
    date: "2026-11-22",
    category: "alternatives",
  },
  "claude-without-filters": {
    date: "2026-11-22",
    category: "chat",
  },
  "openrouter-alternatives": {
    date: "2026-11-22",
    category: "alternatives",
  },
  "best-uncensored-llm": {
    date: "2026-11-22",
    category: "models",
    pinned: true,
  },
  "uncensored-ai-writer": {
    date: "2026-11-22",
    category: "chat",
    pinned: true,
  },
  "unbiased-ai-chatbot": {
    date: "2026-11-22",
    category: "chat",
  },
  "ai-chat-no-sign-up": {
    date: "2026-11-22",
    category: "chat",
    pinned: true,
  },
  "uncensored-llm-without-gpu": {
    date: "2026-11-21",
    category: "models",
  },
  "uncensored-llm-api": {
    date: "2026-11-27",
    category: "developers",
  },
  "chatgpt-jailbreak-alternative": {
    date: "2026-11-21",
    category: "chat",
  },
  "venice-ai-alternatives": {
    date: "2026-11-21",
    category: "alternatives",
    pinned: true,
  },
  "character-ai-alternatives": {
    date: "2026-11-19",
    category: "alternatives",
  },
  "abliterated-vs-uncensored-models": {
    date: "2026-11-19",
    category: "models",
  },
  "uncensored-ai-image-generator": {
    date: "2026-11-17",
    category: "media",
  },
  "ai-roleplay-without-filter": {
    date: "2026-11-17",
    category: "chat",
  },
  "ai-music-and-voice-generators": {
    date: "2026-11-16",
    category: "media",
  },
  "ai-video-generators-compared": {
    date: "2026-11-15",
    category: "media",
  },
  "openai-anthropic-compatible-api": {
    date: "2026-11-15",
    category: "developers",
  },
  "chatgpt-alternative-without-filters": {
    date: "2026-11-13",
    category: "alternatives",
  },
  "unbottled-api-in-coding-tools": {
    date: "2026-11-12",
    category: "developers",
  },
  "uncensored-models-what-each-is-good-at": {
    date: "2026-11-09",
    category: "models",
  },
  "model-refresh-uncensored-providers": {
    date: "2026-11-07",
    category: "models",
  },
  "whats-new-november-2026": {
    date: "2026-11-06",
    category: "company",
  },
  "hermes-thea-two-way-remote": {
    date: "2026-11-06",
    category: "company",
  },
  "interactive-coding-agent": {
    date: "2026-11-06",
    category: "company",
  },
  "e2e-tests-found-real-bugs": {
    date: "2026-11-06",
    category: "company",
  },
  "whats-new-may-2026": {
    date: "2026-05-04",
    category: "company",
  },
  "whats-new-april-2026": {
    date: "2026-04-06",
    category: "company",
  },
  "one-endpoint-every-surface": {
    date: "2026-04-03",
    category: "company",
  },
  "skill-sharing-economy": {
    date: "2026-03-30",
    category: "earning",
  },
  "referral-for-beginners": {
    date: "2026-03-30",
    category: "earning",
  },
  "referral-for-developers": {
    date: "2026-03-30",
    category: "earning",
  },
  "referral-for-affiliate-pros": {
    date: "2026-03-30",
    category: "earning",
  },
  "one-codebase-13-platforms": {
    date: "2026-03-28",
    category: "company",
  },
  "type-checker-made-ai-stop-lying": {
    date: "2026-03-28",
    category: "company",
  },
  "dead-trading-bot-to-monitoring-engine": {
    date: "2026-03-28",
    category: "company",
  },
} as const satisfies Record<string, BlogPostFields>;

export type BlogPostSlug = keyof typeof BLOG_POSTS;

/**
 * Card keys of guides published without Portuguese and Indonesian editions
 * (a union of `posts.*` keys, `never` while every guide has both).
 */
export type PendingGuideCardKey = never;

/**
 * Guides published without Portuguese and Indonesian editions. Listed guides
 * redirect pt/id requests to English and stay out of pt/id cards, sitemaps
 * and hreflang until their dictionaries exist.
 */
export const GUIDES_PENDING_PT_ID: readonly (readonly [
  BlogPostSlug,
  PendingGuideCardKey,
])[] = [];

export function hasBlogPostTranslation(
  slug: string,
  locale: CountryLanguage,
): boolean {
  const language = getLanguageFromLocale(locale);
  return (
    (language !== "pt" && language !== "id") ||
    !GUIDES_PENDING_PT_ID.some(([pendingSlug]) => pendingSlug === slug)
  );
}

export function blogPostSeoLocales(slug: string): CountryLanguage[] {
  return SEO_LOCALES.filter((locale) => hasBlogPostTranslation(slug, locale));
}

const postDateFormatters = new Map<
  ReturnType<typeof getLanguageFromLocale>,
  Intl.DateTimeFormat
>();

/** "4 May 2026" / "4. Mai 2026" / "4 maja 2026" - UTC so SSR and client agree. */
export function formatPostDate(
  slug: BlogPostSlug,
  locale: CountryLanguage,
): string {
  const language = getLanguageFromLocale(locale);
  let formatter = postDateFormatters.get(language);
  if (formatter === undefined) {
    formatter = new Intl.DateTimeFormat(language, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
    postDateFormatters.set(language, formatter);
  }
  return formatter.format(new Date(`${BLOG_POSTS[slug].date}T00:00:00Z`));
}

/** The posts with a pin, and nothing else, stand above the newer ones. */
export function isPinnedBlogPost(slug: BlogPostSlug): boolean {
  return "pinned" in BLOG_POSTS[slug];
}
