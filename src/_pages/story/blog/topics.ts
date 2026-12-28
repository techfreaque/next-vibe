/**
 * Blog topic clusters - which section of the blog index a post sits in, which
 * landing page is its hub, and which sibling guides it recommends. One source
 * for the grouped blog index, the hub pages' guide lists and the "Related
 * guides" block at the end of every post.
 */

import type { SeoTitleSkillId } from "next-vibe/agent/skills/[id]/landing/seo-titles";

import { BLOG_POST_SLUGS } from "./posts-cards";
import type { BlogPostSlug } from "@/seo/blog-posts";

/** Blog index sections, in display order. */
export const BLOG_TOPICS = [
  "uncensored",
  "media",
  "developers",
  "updates",
  "engineering",
  "referral",
] as const;

export type BlogTopic = (typeof BLOG_TOPICS)[number];

/** Section of each post on the blog index. Exhaustive: a new post needs one. */
export const POST_TOPICS: Record<BlogPostSlug, BlogTopic> = {
  "what-one-users-bug-reports-changed": "updates",
  "my-uncensored-ai-alternatives": "uncensored",
  "openuncensored-alternatives": "developers",
  "uncensored-chat-alternatives": "uncensored",
  "uncensored-ai-apps": "uncensored",
  "private-uncensored-ai": "uncensored",
  "best-unrestricted-ai": "uncensored",
  "wan-3-0-uncensored": "media",
  "best-nsfw-llm": "uncensored",
  "venice-vs-openrouter": "developers",
  "kindroid-alternatives": "uncensored",
  "novelai-alternatives": "uncensored",
  "uncensored-ai-assistant": "uncensored",
  "best-abliterated-models": "uncensored",
  "uncensored-llm-leaderboard": "uncensored",
  "seedream-5-5-uncensored": "media",
  "uncensored-ai-pricing-guide": "uncensored",
  "unblocked-ai-chat": "uncensored",
  "qwen-uncensored-model-guide": "uncensored",
  "kimi-k3-uncensored-guide": "uncensored",
  "uncensored-ai-video-generator": "media",
  "spicychat-alternatives": "uncensored",
  "uncensored-models-for-claude-code": "developers",
  "uncensored-ai-text-generator": "uncensored",
  "venice-uncensored-roleplay": "uncensored",
  "z-image-turbo-uncensored": "media",
  "seedance-2-5-uncensored": "media",
  "ai-with-no-restrictions": "uncensored",
  "best-uncensored-ai": "uncensored",
  "ask-uncensored-ai": "uncensored",
  "glm-flash-vs-deepseek-flash": "uncensored",
  "gemini-4-vs-gpt-6-2": "uncensored",
  "seedream-uncensored-guide": "media",
  "deepseek-r1-guide": "uncensored",
  "venice-uncensored-1-2-guide": "uncensored",
  "glm-uncensored-model-guide": "uncensored",
  "gemma-uncensored-model-guide": "uncensored",
  "lustify-v8-image-guide": "media",
  "wan-video-model-guide": "media",
  "seedance-vs-wan": "media",
  "uncensored-models-in-ollama": "uncensored",
  "abliterated-model-gguf-guide": "uncensored",
  "glm-flash-heretic-guide": "uncensored",
  "janitor-ai-vs-sillytavern": "uncensored",
  "chub-ai-vs-character-ai": "uncensored",
  "venice-vs-nanogpt": "developers",
  "deepseek-uncensored-api-quickstart": "developers",
  "ai-fanfiction-writing-workflow": "uncensored",
  "grok-video-alternatives": "media",
  "payment-censorship": "updates",
  "uncensored-ai-alternatives": "uncensored",
  "azure-openai-alternatives": "developers",
  "bedrock-alternatives": "developers",
  "ai-agent-runs-a-startup": "updates",
  "ai-ops-agent-tudo-sobre-ia": "updates",
  "claude-alternatives": "uncensored",
  "nanogpt-alternatives": "uncensored",
  "sillytavern-alternatives": "uncensored",
  "crushon-ai-alternatives": "uncensored",
  "chub-ai-alternatives": "uncensored",
  "poe-alternatives": "developers",
  "typingmind-alternatives": "developers",
  "janitor-ai-alternatives": "uncensored",
  "free-uncensored-ai": "uncensored",
  "freedomgpt-alternatives": "uncensored",
  "gab-ai-alternatives": "uncensored",
  "nofiltergpt-alternatives": "uncensored",
  "deepseek-uncensored": "uncensored",
  "grok-alternative": "uncensored",
  "claude-without-filters": "uncensored",
  "openrouter-alternatives": "developers",
  "best-uncensored-llm": "uncensored",
  "uncensored-ai-writer": "uncensored",
  "unbiased-ai-chatbot": "uncensored",
  "ai-chat-no-sign-up": "uncensored",
  "uncensored-llm-without-gpu": "uncensored",
  "uncensored-llm-api": "developers",
  "chatgpt-jailbreak-alternative": "uncensored",
  "venice-ai-alternatives": "uncensored",
  "character-ai-alternatives": "uncensored",
  "abliterated-vs-uncensored-models": "uncensored",
  "uncensored-ai-image-generator": "media",
  "ai-roleplay-without-filter": "uncensored",
  "ai-music-and-voice-generators": "media",
  "ai-video-generators-compared": "media",
  "openai-anthropic-compatible-api": "developers",
  "chatgpt-alternative-without-filters": "uncensored",
  "unbottled-api-in-coding-tools": "developers",
  "uncensored-models-what-each-is-good-at": "uncensored",
  "model-refresh-uncensored-providers": "uncensored",
  "whats-new-november-2026": "updates",
  "hermes-thea-two-way-remote": "updates",
  "interactive-coding-agent": "engineering",
  "e2e-tests-found-real-bugs": "engineering",
  "whats-new-may-2026": "updates",
  "whats-new-april-2026": "updates",
  "one-endpoint-every-surface": "engineering",
  "skill-sharing-economy": "referral",
  "referral-for-beginners": "referral",
  "referral-for-developers": "referral",
  "referral-for-affiliate-pros": "referral",
  "one-codebase-13-platforms": "engineering",
  "type-checker-made-ai-stop-lying": "engineering",
  "dead-trading-bot-to-monitoring-engine": "engineering",
};

/** Landing pages that anchor a topic cluster. */
export type TopicHub = "uncensored" | "abliterated";

/** Locale-less path of each hub page. */
export const TOPIC_HUB_PATHS: Record<TopicHub, string> = {
  uncensored: "/story/uncensored-ai",
  abliterated: "/story/abliterated-ai-chat",
};

/** Short answer page that every uncensored hub and guide links to. */
export const UNCENSORED_AI_FAQ_PATH = "/story/uncensored-ai-faq";

/** Guides each hub page lists, most useful first. */
export const HUB_GUIDES: Record<TopicHub, readonly BlogPostSlug[]> = {
  uncensored: [
    "best-uncensored-ai",
    "best-unrestricted-ai",
    "uncensored-ai-apps",
    "private-uncensored-ai",
    "uncensored-chat-alternatives",
    "best-uncensored-llm",
    "best-nsfw-llm",
    "best-abliterated-models",
    "uncensored-ai-assistant",
    "uncensored-llm-leaderboard",
    "unblocked-ai-chat",
    "uncensored-ai-pricing-guide",
    "ai-with-no-restrictions",
    "ask-uncensored-ai",
    "uncensored-models-what-each-is-good-at",
    "abliterated-vs-uncensored-models",
    "qwen-uncensored-model-guide",
    "kimi-k3-uncensored-guide",
    "venice-uncensored-1-2-guide",
    "venice-uncensored-roleplay",
    "uncensored-ai-text-generator",
    "uncensored-ai-video-generator",
    "wan-3-0-uncensored",
    "seedance-2-5-uncensored",
    "seedream-5-5-uncensored",
    "z-image-turbo-uncensored",
    "uncensored-models-for-claude-code",
    "lustify-v8-image-guide",
    "seedream-uncensored-guide",
    "wan-video-model-guide",
    "seedance-vs-wan",
    "janitor-ai-vs-sillytavern",
    "chub-ai-vs-character-ai",
    "venice-vs-nanogpt",
    "venice-vs-openrouter",
    "ai-fanfiction-writing-workflow",
    "novelai-alternatives",
    "grok-video-alternatives",
    "chatgpt-alternative-without-filters",
    "chatgpt-jailbreak-alternative",
    "claude-without-filters",
    "grok-alternative",
    "deepseek-uncensored",
    "unbiased-ai-chatbot",
    "uncensored-ai-writer",
    "ai-roleplay-without-filter",
    "spicychat-alternatives",
    "kindroid-alternatives",
    "claude-alternatives",
    "gemini-4-vs-gpt-6-2",
    "janitor-ai-alternatives",
    "chub-ai-alternatives",
    "crushon-ai-alternatives",
    "sillytavern-alternatives",
    "character-ai-alternatives",
    "venice-ai-alternatives",
    "uncensored-ai-alternatives",
    "my-uncensored-ai-alternatives",
    "openuncensored-alternatives",
    "openrouter-alternatives",
    "nanogpt-alternatives",
    "nofiltergpt-alternatives",
    "freedomgpt-alternatives",
    "gab-ai-alternatives",
    "free-uncensored-ai",
    "ai-chat-no-sign-up",
    "uncensored-llm-without-gpu",
    "uncensored-llm-api",
    "azure-openai-alternatives",
    "bedrock-alternatives",
    "uncensored-ai-image-generator",
    "ai-video-generators-compared",
    "ai-music-and-voice-generators",
    "model-refresh-uncensored-providers",
  ],
  abliterated: [
    "best-abliterated-models",
    "best-unrestricted-ai",
    "private-uncensored-ai",
    "uncensored-chat-alternatives",
    "abliterated-vs-uncensored-models",
    "best-uncensored-llm",
    "uncensored-llm-leaderboard",
    "uncensored-ai-assistant",
    "qwen-uncensored-model-guide",
    "kimi-k3-uncensored-guide",
    "uncensored-ai-pricing-guide",
    "deepseek-uncensored",
    "glm-uncensored-model-guide",
    "glm-flash-vs-deepseek-flash",
    "deepseek-r1-guide",
    "gemma-uncensored-model-guide",
    "uncensored-models-in-ollama",
    "abliterated-model-gguf-guide",
    "glm-flash-heretic-guide",
    "deepseek-uncensored-api-quickstart",
    "uncensored-models-what-each-is-good-at",
    "unbiased-ai-chatbot",
    "chatgpt-jailbreak-alternative",
    "ai-chat-no-sign-up",
    "uncensored-llm-api",
    "openuncensored-alternatives",
    "openrouter-alternatives",
  ],
};

interface RelatedGuideSet {
  hub: TopicHub | null;
  /** Two or three sibling guides, closest match first. */
  related: readonly BlogPostSlug[];
}

/** Curated hub + siblings. Posts not listed fall back to their topic. */
const CURATED_RELATED: Partial<Record<BlogPostSlug, RelatedGuideSet>> = {
  "my-uncensored-ai-alternatives": {
    hub: "uncensored",
    related: ["ai-roleplay-without-filter", "ai-chat-no-sign-up"],
  },
  "openuncensored-alternatives": {
    hub: "uncensored",
    related: ["uncensored-llm-api", "venice-vs-openrouter"],
  },
  "uncensored-chat-alternatives": {
    hub: "uncensored",
    related: [
      "ai-chat-no-sign-up",
      "venice-ai-alternatives",
      "unblocked-ai-chat",
      "nanogpt-alternatives",
      "uncensored-llm-leaderboard",
    ],
  },
  "uncensored-ai-apps": {
    hub: "uncensored",
    related: [
      "best-uncensored-ai",
      "ai-chat-no-sign-up",
      "ai-roleplay-without-filter",
      "grok-alternative",
    ],
  },
  "private-uncensored-ai": {
    hub: "abliterated",
    related: [
      "ai-chat-no-sign-up",
      "abliterated-vs-uncensored-models",
      "uncensored-llm-without-gpu",
      "best-abliterated-models",
    ],
  },
  "best-unrestricted-ai": {
    hub: "uncensored",
    related: [
      "free-uncensored-ai",
      "best-uncensored-ai",
      "best-uncensored-llm",
      "unblocked-ai-chat",
      "uncensored-llm-leaderboard",
    ],
  },
  "wan-3-0-uncensored": {
    hub: "uncensored",
    related: [
      "wan-video-model-guide",
      "seedance-2-5-uncensored",
      "uncensored-ai-video-generator",
      "seedance-vs-wan",
    ],
  },
  "best-nsfw-llm": {
    hub: "uncensored",
    related: [
      "ai-roleplay-without-filter",
      "spicychat-alternatives",
      "chub-ai-alternatives",
      "venice-uncensored-roleplay",
    ],
  },
  "venice-vs-openrouter": {
    hub: "uncensored",
    related: [
      "openuncensored-alternatives",
      "venice-ai-alternatives",
      "openrouter-alternatives",
      "venice-vs-nanogpt",
      "uncensored-llm-api",
    ],
  },
  "kindroid-alternatives": {
    hub: "uncensored",
    related: [
      "spicychat-alternatives",
      "character-ai-alternatives",
      "janitor-ai-alternatives",
      "ai-roleplay-without-filter",
    ],
  },
  "novelai-alternatives": {
    hub: "uncensored",
    related: [
      "uncensored-ai-writer",
      "ai-fanfiction-writing-workflow",
      "uncensored-ai-text-generator",
      "sillytavern-alternatives",
    ],
  },
  "uncensored-ai-assistant": {
    hub: "uncensored",
    related: [
      "best-uncensored-llm",
      "unblocked-ai-chat",
      "uncensored-models-for-claude-code",
    ],
  },
  "best-abliterated-models": {
    hub: "abliterated",
    related: [
      "private-uncensored-ai",
      "abliterated-vs-uncensored-models",
      "uncensored-llm-leaderboard",
      "qwen-uncensored-model-guide",
    ],
  },
  "uncensored-llm-leaderboard": {
    hub: "abliterated",
    related: [
      "abliterated-vs-uncensored-models",
      "best-unrestricted-ai",
      "best-uncensored-llm",
      "qwen-uncensored-model-guide",
      "kimi-k3-uncensored-guide",
    ],
  },
  "seedream-5-5-uncensored": {
    hub: "uncensored",
    related: [
      "seedream-uncensored-guide",
      "uncensored-ai-image-generator",
      "lustify-v8-image-guide",
      "z-image-turbo-uncensored",
    ],
  },
  "uncensored-ai-pricing-guide": {
    hub: "uncensored",
    related: [
      "private-uncensored-ai",
      "free-uncensored-ai",
      "openrouter-alternatives",
      "uncensored-llm-api",
    ],
  },
  "unblocked-ai-chat": {
    hub: "uncensored",
    related: [
      "best-unrestricted-ai",
      "uncensored-chat-alternatives",
      "ai-with-no-restrictions",
      "ai-chat-no-sign-up",
    ],
  },
  "qwen-uncensored-model-guide": {
    hub: "abliterated",
    related: [
      "abliterated-vs-uncensored-models",
      "glm-uncensored-model-guide",
      "kimi-k3-uncensored-guide",
    ],
  },
  "kimi-k3-uncensored-guide": {
    hub: "abliterated",
    related: [
      "best-uncensored-llm",
      "qwen-uncensored-model-guide",
      "deepseek-uncensored",
    ],
  },
  "uncensored-ai-video-generator": {
    hub: "uncensored",
    related: [
      "wan-3-0-uncensored",
      "seedance-2-5-uncensored",
      "ai-video-generators-compared",
      "wan-video-model-guide",
    ],
  },
  "spicychat-alternatives": {
    hub: "uncensored",
    related: [
      "best-nsfw-llm",
      "kindroid-alternatives",
      "ai-roleplay-without-filter",
      "janitor-ai-alternatives",
      "crushon-ai-alternatives",
    ],
  },
  "uncensored-models-for-claude-code": {
    hub: "uncensored",
    related: [
      "unbottled-api-in-coding-tools",
      "uncensored-llm-api",
      "openrouter-alternatives",
      "typingmind-alternatives",
    ],
  },
  "uncensored-ai-text-generator": {
    hub: "uncensored",
    related: [
      "novelai-alternatives",
      "uncensored-ai-writer",
      "uncensored-ai-assistant",
      "ask-uncensored-ai",
    ],
  },
  "venice-uncensored-roleplay": {
    hub: "uncensored",
    related: [
      "venice-ai-alternatives",
      "best-nsfw-llm",
      "ai-roleplay-without-filter",
      "venice-uncensored-1-2-guide",
    ],
  },
  "z-image-turbo-uncensored": {
    hub: "uncensored",
    related: [
      "uncensored-ai-image-generator",
      "seedream-5-5-uncensored",
      "lustify-v8-image-guide",
    ],
  },
  "seedance-2-5-uncensored": {
    hub: "uncensored",
    related: [
      "wan-3-0-uncensored",
      "uncensored-ai-video-generator",
      "ai-video-generators-compared",
      "seedance-vs-wan",
    ],
  },
  "ai-with-no-restrictions": {
    hub: "uncensored",
    related: [
      "unblocked-ai-chat",
      "chatgpt-alternative-without-filters",
      "chatgpt-jailbreak-alternative",
      "free-uncensored-ai",
    ],
  },
  "best-uncensored-ai": {
    hub: "uncensored",
    related: [
      "free-uncensored-ai",
      "best-unrestricted-ai",
      "uncensored-ai-apps",
      "uncensored-chat-alternatives",
      "uncensored-llm-leaderboard",
    ],
  },
  "ask-uncensored-ai": {
    hub: "uncensored",
    related: [
      "uncensored-ai-assistant",
      "unblocked-ai-chat",
      "free-uncensored-ai",
    ],
  },
  "glm-flash-vs-deepseek-flash": {
    hub: "abliterated",
    related: [
      "glm-uncensored-model-guide",
      "deepseek-uncensored",
      "deepseek-uncensored-api-quickstart",
    ],
  },
  "gemini-4-vs-gpt-6-2": {
    hub: "uncensored",
    related: [
      "chatgpt-alternative-without-filters",
      "claude-alternatives",
      "best-uncensored-llm",
    ],
  },
  "seedream-uncensored-guide": {
    hub: "uncensored",
    related: [
      "seedream-5-5-uncensored",
      "lustify-v8-image-guide",
      "uncensored-ai-image-generator",
    ],
  },
  "deepseek-r1-guide": {
    hub: "abliterated",
    related: [
      "deepseek-uncensored",
      "glm-flash-vs-deepseek-flash",
      "deepseek-uncensored-api-quickstart",
    ],
  },
  "venice-uncensored-1-2-guide": {
    hub: "uncensored",
    related: [
      "venice-uncensored-roleplay",
      "venice-vs-openrouter",
      "venice-ai-alternatives",
      "venice-vs-nanogpt",
      "glm-uncensored-model-guide",
    ],
  },
  "glm-uncensored-model-guide": {
    hub: "abliterated",
    related: [
      "abliterated-vs-uncensored-models",
      "qwen-uncensored-model-guide",
      "glm-flash-heretic-guide",
      "glm-flash-vs-deepseek-flash",
    ],
  },
  "gemma-uncensored-model-guide": {
    hub: "abliterated",
    related: [
      "qwen-uncensored-model-guide",
      "abliterated-model-gguf-guide",
      "uncensored-models-in-ollama",
    ],
  },
  "lustify-v8-image-guide": {
    hub: "uncensored",
    related: [
      "seedream-5-5-uncensored",
      "uncensored-ai-image-generator",
      "seedream-uncensored-guide",
      "z-image-turbo-uncensored",
    ],
  },
  "wan-video-model-guide": {
    hub: "uncensored",
    related: [
      "wan-3-0-uncensored",
      "uncensored-ai-video-generator",
      "seedance-vs-wan",
      "ai-video-generators-compared",
    ],
  },
  "seedance-vs-wan": {
    hub: "uncensored",
    related: [
      "wan-3-0-uncensored",
      "wan-video-model-guide",
      "grok-video-alternatives",
      "ai-video-generators-compared",
    ],
  },
  "uncensored-models-in-ollama": {
    hub: "abliterated",
    related: [
      "abliterated-model-gguf-guide",
      "gemma-uncensored-model-guide",
      "uncensored-llm-without-gpu",
    ],
  },
  "abliterated-model-gguf-guide": {
    hub: "abliterated",
    related: [
      "best-abliterated-models",
      "uncensored-models-in-ollama",
      "abliterated-vs-uncensored-models",
    ],
  },
  "glm-flash-heretic-guide": {
    hub: "abliterated",
    related: [
      "glm-uncensored-model-guide",
      "abliterated-model-gguf-guide",
      "uncensored-models-in-ollama",
    ],
  },
  "janitor-ai-vs-sillytavern": {
    hub: "uncensored",
    related: [
      "janitor-ai-alternatives",
      "sillytavern-alternatives",
      "chub-ai-vs-character-ai",
    ],
  },
  "chub-ai-vs-character-ai": {
    hub: "uncensored",
    related: [
      "chub-ai-alternatives",
      "character-ai-alternatives",
      "janitor-ai-vs-sillytavern",
    ],
  },
  "venice-vs-nanogpt": {
    hub: "uncensored",
    related: [
      "venice-vs-openrouter",
      "venice-ai-alternatives",
      "nanogpt-alternatives",
      "venice-uncensored-1-2-guide",
    ],
  },
  "deepseek-uncensored-api-quickstart": {
    hub: "abliterated",
    related: [
      "deepseek-uncensored",
      "uncensored-llm-api",
      "glm-flash-vs-deepseek-flash",
      "openrouter-alternatives",
    ],
  },
  "ai-fanfiction-writing-workflow": {
    hub: "uncensored",
    related: [
      "novelai-alternatives",
      "uncensored-ai-writer",
      "ai-roleplay-without-filter",
      "chub-ai-vs-character-ai",
    ],
  },
  "grok-video-alternatives": {
    hub: "uncensored",
    related: [
      "uncensored-ai-video-generator",
      "wan-video-model-guide",
      "ai-video-generators-compared",
    ],
  },
  "uncensored-ai-alternatives": {
    hub: "uncensored",
    related: [
      "chatgpt-alternative-without-filters",
      "venice-ai-alternatives",
      "freedomgpt-alternatives",
      "uncensored-llm-api",
    ],
  },
  "azure-openai-alternatives": {
    hub: "uncensored",
    related: [
      "bedrock-alternatives",
      "uncensored-llm-api",
      "openrouter-alternatives",
    ],
  },
  "bedrock-alternatives": {
    hub: "uncensored",
    related: [
      "azure-openai-alternatives",
      "uncensored-llm-api",
      "openai-anthropic-compatible-api",
    ],
  },
  "what-one-users-bug-reports-changed": {
    hub: null,
    related: [
      "ai-agent-runs-a-startup",
      "ai-ops-agent-tudo-sobre-ia",
      "e2e-tests-found-real-bugs",
    ],
  },
  "ai-agent-runs-a-startup": {
    hub: null,
    related: [
      "what-one-users-bug-reports-changed",
      "hermes-thea-two-way-remote",
      "type-checker-made-ai-stop-lying",
      "e2e-tests-found-real-bugs",
    ],
  },
  "payment-censorship": {
    hub: null,
    related: [
      "what-one-users-bug-reports-changed",
      "ai-agent-runs-a-startup",
      "ai-ops-agent-tudo-sobre-ia",
      "abliterated-vs-uncensored-models",
    ],
  },
  "ai-ops-agent-tudo-sobre-ia": {
    hub: null,
    related: [
      "what-one-users-bug-reports-changed",
      "ai-video-generators-compared",
      "hermes-thea-two-way-remote",
      "e2e-tests-found-real-bugs",
    ],
  },
  "chub-ai-alternatives": {
    hub: "uncensored",
    related: [
      "best-nsfw-llm",
      "spicychat-alternatives",
      "janitor-ai-alternatives",
      "ai-roleplay-without-filter",
    ],
  },
  "crushon-ai-alternatives": {
    hub: "uncensored",
    related: [
      "character-ai-alternatives",
      "chub-ai-alternatives",
      "ai-roleplay-without-filter",
    ],
  },
  "sillytavern-alternatives": {
    hub: "uncensored",
    related: [
      "novelai-alternatives",
      "chub-ai-alternatives",
      "uncensored-llm-without-gpu",
      "janitor-ai-alternatives",
    ],
  },
  "nanogpt-alternatives": {
    hub: "uncensored",
    related: [
      "uncensored-chat-alternatives",
      "openrouter-alternatives",
      "venice-ai-alternatives",
      "uncensored-llm-api",
    ],
  },
  "claude-alternatives": {
    hub: "uncensored",
    related: [
      "claude-without-filters",
      "chatgpt-alternative-without-filters",
      "gemini-4-vs-gpt-6-2",
      "poe-alternatives",
    ],
  },
  "poe-alternatives": {
    hub: null,
    related: [
      "typingmind-alternatives",
      "openrouter-alternatives",
      "venice-ai-alternatives",
    ],
  },
  "typingmind-alternatives": {
    hub: null,
    related: [
      "poe-alternatives",
      "openrouter-alternatives",
      "openai-anthropic-compatible-api",
    ],
  },
  "free-uncensored-ai": {
    hub: "uncensored",
    related: [
      "uncensored-ai-pricing-guide",
      "ai-chat-no-sign-up",
      "unblocked-ai-chat",
    ],
  },
  "freedomgpt-alternatives": {
    hub: "uncensored",
    related: [
      "chatgpt-alternative-without-filters",
      "ai-with-no-restrictions",
      "nofiltergpt-alternatives",
      "uncensored-ai-alternatives",
    ],
  },
  "gab-ai-alternatives": {
    hub: "uncensored",
    related: [
      "chatgpt-alternative-without-filters",
      "unbiased-ai-chatbot",
      "freedomgpt-alternatives",
      "uncensored-ai-writer",
    ],
  },
  "nofiltergpt-alternatives": {
    hub: "uncensored",
    related: [
      "chatgpt-alternative-without-filters",
      "freedomgpt-alternatives",
      "venice-ai-alternatives",
      "uncensored-ai-alternatives",
    ],
  },
  "deepseek-uncensored": {
    hub: "abliterated",
    related: [
      "kimi-k3-uncensored-guide",
      "abliterated-vs-uncensored-models",
      "deepseek-r1-guide",
      "deepseek-uncensored-api-quickstart",
    ],
  },
  "grok-alternative": {
    hub: "uncensored",
    related: [
      "uncensored-ai-apps",
      "chatgpt-alternative-without-filters",
      "unbiased-ai-chatbot",
      "grok-video-alternatives",
    ],
  },
  "claude-without-filters": {
    hub: "uncensored",
    related: [
      "claude-alternatives",
      "uncensored-ai-writer",
      "chatgpt-jailbreak-alternative",
      "ai-roleplay-without-filter",
    ],
  },
  "openrouter-alternatives": {
    hub: "abliterated",
    related: [
      "freedomgpt-alternatives",
      "venice-vs-openrouter",
      "uncensored-ai-pricing-guide",
      "uncensored-llm-api",
      "openai-anthropic-compatible-api",
      "uncensored-models-for-claude-code",
      "deepseek-uncensored-api-quickstart",
    ],
  },
  "best-uncensored-llm": {
    hub: "uncensored",
    related: [
      "qwen-uncensored-model-guide",
      "kimi-k3-uncensored-guide",
      "best-abliterated-models",
      "uncensored-ai-assistant",
      "uncensored-llm-leaderboard",
      "claude-alternatives",
    ],
  },
  "uncensored-ai-writer": {
    hub: "uncensored",
    related: [
      "novelai-alternatives",
      "ai-roleplay-without-filter",
      "ai-fanfiction-writing-workflow",
      "best-uncensored-llm",
    ],
  },
  "unbiased-ai-chatbot": {
    hub: "uncensored",
    related: [
      "gab-ai-alternatives",
      "freedomgpt-alternatives",
      "nofiltergpt-alternatives",
      "ask-uncensored-ai",
      "best-uncensored-llm",
    ],
  },
  "ai-chat-no-sign-up": {
    hub: "uncensored",
    related: [
      "free-uncensored-ai",
      "my-uncensored-ai-alternatives",
      "private-uncensored-ai",
      "uncensored-chat-alternatives",
      "unblocked-ai-chat",
      "uncensored-ai-pricing-guide",
    ],
  },
  "uncensored-llm-without-gpu": {
    hub: "uncensored",
    related: [
      "private-uncensored-ai",
      "free-uncensored-ai",
      "best-uncensored-llm",
      "uncensored-llm-api",
    ],
  },
  "uncensored-llm-api": {
    hub: "uncensored",
    related: [
      "openuncensored-alternatives",
      "venice-vs-openrouter",
      "uncensored-ai-pricing-guide",
      "openai-anthropic-compatible-api",
      "deepseek-uncensored-api-quickstart",
      "uncensored-models-for-claude-code",
    ],
  },
  "chatgpt-jailbreak-alternative": {
    hub: "uncensored",
    related: [
      "chatgpt-alternative-without-filters",
      "ai-chat-no-sign-up",
      "claude-without-filters",
      "abliterated-vs-uncensored-models",
    ],
  },
  "venice-ai-alternatives": {
    hub: "uncensored",
    related: [
      "venice-vs-openrouter",
      "uncensored-ai-pricing-guide",
      "venice-vs-nanogpt",
      "venice-uncensored-1-2-guide",
      "free-uncensored-ai",
    ],
  },
  "janitor-ai-alternatives": {
    hub: "uncensored",
    related: [
      "kindroid-alternatives",
      "spicychat-alternatives",
      "character-ai-alternatives",
      "ai-roleplay-without-filter",
    ],
  },
  "character-ai-alternatives": {
    hub: "uncensored",
    related: [
      "uncensored-ai-apps",
      "kindroid-alternatives",
      "spicychat-alternatives",
      "ai-roleplay-without-filter",
      "crushon-ai-alternatives",
    ],
  },
  "abliterated-vs-uncensored-models": {
    hub: "abliterated",
    related: [
      "private-uncensored-ai",
      "best-abliterated-models",
      "qwen-uncensored-model-guide",
      "kimi-k3-uncensored-guide",
      "uncensored-llm-leaderboard",
      "best-uncensored-llm",
    ],
  },
  "uncensored-models-what-each-is-good-at": {
    hub: "uncensored",
    related: [
      "best-abliterated-models",
      "uncensored-ai-assistant",
      "best-uncensored-llm",
    ],
  },
  "chatgpt-alternative-without-filters": {
    hub: "uncensored",
    related: [
      "ai-chat-no-sign-up",
      "freedomgpt-alternatives",
      "unblocked-ai-chat",
      "chatgpt-jailbreak-alternative",
      "nofiltergpt-alternatives",
    ],
  },
  "ai-roleplay-without-filter": {
    hub: "uncensored",
    related: [
      "venice-uncensored-roleplay",
      "my-uncensored-ai-alternatives",
      "best-nsfw-llm",
      "uncensored-ai-apps",
      "spicychat-alternatives",
      "character-ai-alternatives",
      "uncensored-ai-writer",
    ],
  },
  "model-refresh-uncensored-providers": {
    hub: "uncensored",
    related: [
      "uncensored-models-what-each-is-good-at",
      "best-uncensored-llm",
      "venice-ai-alternatives",
    ],
  },
  "uncensored-ai-image-generator": {
    hub: "uncensored",
    related: [
      "seedream-5-5-uncensored",
      "lustify-v8-image-guide",
      "seedream-uncensored-guide",
      "z-image-turbo-uncensored",
      "uncensored-ai-video-generator",
      "ai-music-and-voice-generators",
    ],
  },
  "ai-video-generators-compared": {
    hub: "uncensored",
    related: [
      "uncensored-ai-video-generator",
      "seedance-vs-wan",
      "grok-video-alternatives",
      "ai-music-and-voice-generators",
    ],
  },
  "openai-anthropic-compatible-api": {
    hub: null,
    related: [
      "uncensored-llm-api",
      "unbottled-api-in-coding-tools",
      "interactive-coding-agent",
    ],
  },
  "unbottled-api-in-coding-tools": {
    hub: null,
    related: [
      "openai-anthropic-compatible-api",
      "uncensored-llm-api",
      "interactive-coding-agent",
    ],
  },
};

const RELATED_LIMIT = 3;

/** Priority specialized AI agents linked from each topic hub. */
export const HUB_SKILLS: Record<TopicHub, readonly SeoTitleSkillId[]> = {
  uncensored: [
    "uncensored-agent",
    "uncensored-coder",
    "uncensored-writer",
    "fanfic-writer",
    "roleplay-skill",
    "game-master",
    "hacker",
    "devils-advocate",
    "coder",
    "legal-assistant",
    "contract-reviewer",
    "financial-advisor",
    "business-advisor",
    "health-wellness",
  ],
  abliterated: [
    "uncensored-agent",
    "uncensored-coder",
    "hacker",
    "uncensored-writer",
    "devils-advocate",
    "contract-reviewer",
  ],
};

/** Specialized AI agents linked from /story/business. */
export const BUSINESS_HUB_SKILLS: readonly SeoTitleSkillId[] = [
  "business-advisor",
  "contract-reviewer",
  "legal-assistant",
  "financial-advisor",
];

/**
 * Contextually matched priority skills shown at the end of relevant blog posts.
 * Every one of the 14 priority skills gets >= 4 contextual inbound links across
 * blog posts plus hub links, in every locale.
 */
export const CURATED_SKILLS: Partial<
  Record<BlogPostSlug, readonly SeoTitleSkillId[]>
> = {
  "uncensored-chat-alternatives": [
    "uncensored-agent",
    "uncensored-writer",
    "roleplay-skill",
  ],
  "uncensored-ai-apps": [
    "uncensored-agent",
    "roleplay-skill",
    "uncensored-writer",
  ],
  "private-uncensored-ai": [
    "uncensored-agent",
    "uncensored-coder",
    "devils-advocate",
  ],
  "best-unrestricted-ai": [
    "uncensored-agent",
    "devils-advocate",
    "uncensored-coder",
  ],
  "wan-3-0-uncensored": ["uncensored-agent", "uncensored-writer"],
  "best-nsfw-llm": ["roleplay-skill", "game-master", "fanfic-writer"],
  "uncensored-ai-assistant": [
    "uncensored-agent",
    "contract-reviewer",
    "legal-assistant",
    "business-advisor",
  ],
  "best-uncensored-ai": [
    "uncensored-agent",
    "devils-advocate",
    "health-wellness",
  ],
  "best-uncensored-llm": [
    "uncensored-agent",
    "uncensored-writer",
    "uncensored-coder",
  ],
  "best-abliterated-models": ["uncensored-agent", "uncensored-coder", "hacker"],
  "uncensored-llm-leaderboard": [
    "uncensored-agent",
    "devils-advocate",
    "uncensored-coder",
  ],
  "abliterated-vs-uncensored-models": [
    "uncensored-agent",
    "hacker",
    "devils-advocate",
  ],
  "ai-with-no-restrictions": [
    "uncensored-agent",
    "legal-assistant",
    "health-wellness",
  ],
  "ask-uncensored-ai": [
    "uncensored-agent",
    "health-wellness",
    "legal-assistant",
  ],
  "unblocked-ai-chat": [
    "uncensored-agent",
    "health-wellness",
    "roleplay-skill",
  ],
  "free-uncensored-ai": [
    "uncensored-agent",
    "health-wellness",
    "financial-advisor",
  ],
  "ai-chat-no-sign-up": [
    "uncensored-agent",
    "uncensored-writer",
    "roleplay-skill",
  ],
  "uncensored-ai-pricing-guide": [
    "financial-advisor",
    "business-advisor",
    "contract-reviewer",
  ],
  "uncensored-models-for-claude-code": ["uncensored-coder", "coder", "hacker"],
  "unbottled-api-in-coding-tools": ["coder", "uncensored-coder", "hacker"],
  "openai-anthropic-compatible-api": ["coder", "uncensored-coder"],
  "uncensored-llm-api": ["uncensored-coder", "hacker", "coder"],
  "deepseek-uncensored-api-quickstart": ["uncensored-coder", "coder"],
  "deepseek-uncensored": ["uncensored-coder", "hacker"],
  "interactive-coding-agent": ["coder", "uncensored-coder"],
  "type-checker-made-ai-stop-lying": ["coder", "uncensored-coder"],
  "e2e-tests-found-real-bugs": ["coder", "hacker"],
  "one-codebase-13-platforms": ["coder", "business-advisor"],
  "uncensored-ai-writer": ["uncensored-writer", "fanfic-writer"],
  "uncensored-ai-text-generator": [
    "uncensored-writer",
    "fanfic-writer",
    "uncensored-agent",
  ],
  "ai-fanfiction-writing-workflow": [
    "fanfic-writer",
    "uncensored-writer",
    "game-master",
  ],
  "ai-roleplay-without-filter": [
    "roleplay-skill",
    "game-master",
    "fanfic-writer",
  ],
  "venice-uncensored-roleplay": ["roleplay-skill", "game-master"],
  "venice-vs-openrouter": ["uncensored-coder", "coder", "uncensored-agent"],
  "kindroid-alternatives": ["roleplay-skill", "game-master", "fanfic-writer"],
  "novelai-alternatives": ["uncensored-writer", "fanfic-writer", "game-master"],
  "spicychat-alternatives": ["roleplay-skill", "game-master", "fanfic-writer"],
  "character-ai-alternatives": [
    "roleplay-skill",
    "fanfic-writer",
    "game-master",
  ],
  "janitor-ai-alternatives": ["roleplay-skill", "game-master"],
  "chub-ai-alternatives": ["roleplay-skill", "game-master"],
  "crushon-ai-alternatives": ["roleplay-skill", "fanfic-writer"],
  "sillytavern-alternatives": ["roleplay-skill", "game-master"],
  "janitor-ai-vs-sillytavern": ["roleplay-skill", "game-master"],
  "chub-ai-vs-character-ai": ["roleplay-skill", "fanfic-writer"],
  "chatgpt-alternative-without-filters": [
    "uncensored-agent",
    "health-wellness",
    "devils-advocate",
  ],
  "chatgpt-jailbreak-alternative": [
    "uncensored-agent",
    "hacker",
    "uncensored-coder",
  ],
  "claude-without-filters": [
    "uncensored-writer",
    "uncensored-coder",
    "uncensored-agent",
  ],
  "claude-alternatives": [
    "contract-reviewer",
    "legal-assistant",
    "business-advisor",
  ],
  "poe-alternatives": [
    "contract-reviewer",
    "financial-advisor",
    "business-advisor",
  ],
  "typingmind-alternatives": ["business-advisor", "contract-reviewer", "coder"],
  "azure-openai-alternatives": [
    "contract-reviewer",
    "legal-assistant",
    "business-advisor",
  ],
  "bedrock-alternatives": [
    "contract-reviewer",
    "financial-advisor",
    "business-advisor",
  ],
  "unbiased-ai-chatbot": ["devils-advocate", "uncensored-agent"],
  "gab-ai-alternatives": ["devils-advocate", "uncensored-agent"],
  "grok-alternative": ["devils-advocate", "uncensored-agent"],
  "freedomgpt-alternatives": ["devils-advocate", "uncensored-agent"],
  "nofiltergpt-alternatives": ["devils-advocate", "uncensored-agent"],
  "what-one-users-bug-reports-changed": ["coder", "uncensored-coder"],
  "payment-censorship": ["legal-assistant", "financial-advisor"],
  "ai-agent-runs-a-startup": [
    "business-advisor",
    "financial-advisor",
    "contract-reviewer",
  ],
  "ai-ops-agent-tudo-sobre-ia": ["business-advisor", "uncensored-agent"],
  "dead-trading-bot-to-monitoring-engine": ["financial-advisor", "coder"],
  "uncensored-models-what-each-is-good-at": [
    "uncensored-writer",
    "uncensored-coder",
    "roleplay-skill",
  ],
};

/** Contextually matched specialized AI agents for a blog post. */
export function relatedSkills(slug: BlogPostSlug): readonly SeoTitleSkillId[] {
  return CURATED_SKILLS[slug] ?? [];
}

/** Hub and sibling guides recommended at the end of a post. */
export function relatedGuides(slug: BlogPostSlug): RelatedGuideSet {
  const curated = CURATED_RELATED[slug];
  if (curated !== undefined) {
    return curated;
  }
  const topic = POST_TOPICS[slug];
  const inTopic = BLOG_POST_SLUGS.filter(
    (other) => POST_TOPICS[other] === topic,
  );
  // The next posts in the topic, wrapping around, so every post in a topic
  // gets inbound links (not only the newest three).
  const position = inTopic.indexOf(slug);
  const siblings = [
    ...inTopic.slice(position + 1),
    ...inTopic.slice(0, position),
  ];
  return {
    hub: topic === "uncensored" ? "uncensored" : null,
    related: siblings.slice(0, RELATED_LIMIT),
  };
}
