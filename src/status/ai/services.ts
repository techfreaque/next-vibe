/**
 * The AIs the status page reports on, each with the public status feed of its
 * own maker. Client-safe. Only feeds a maker publishes for subscribers or
 * documents for programs are read: Claude's page closes /api/ to robots, so
 * its Atom history is used. A maker without such a feed (Microsoft Copilot,
 * Character.AI, Kimi, Mistral) is left out instead of guessed at.
 */

import type { ModelProviderId } from "next-vibe/agent/models/models";

export const AI_SERVICE_IDS = [
  "chatgpt",
  "claude",
  "gemini",
  "grok",
  "deepseek",
  "perplexity",
] as const;
export type AiServiceId = (typeof AI_SERVICE_IDS)[number];

export type AiFeed =
  | {
      kind: "incident-io";
      feedUrl: string;
      incidentsUrl: string;
      /** Incidents that name one of these parts, or the title pattern, count. */
      parts: readonly string[] | null;
      title: RegExp | null;
      /** A full outage of one of these parts is an outage of the service. */
      coreParts: readonly string[];
    }
  | { kind: "statuspage-atom"; feedUrl: string }
  | { kind: "google"; feedUrl: string; productId: string }
  | { kind: "xai"; feedUrl: string; partPrefix: string }
  | { kind: "flashduty"; feedUrl: string };

export interface AiService {
  id: AiServiceId;
  /** Product name, the same in every language. */
  name: string;
  /** Key of the maker in the model registry. */
  maker: ModelProviderId;
  /** The maker's status page, for people. */
  statusUrl: string;
  /**
   * Own address /status/<id>. Only where people search for it: impressions in
   * Bing Keyword Research, 2026-09-30 to 2026-12-27, all countries: "is
   * chatgpt down" 19.4K, "is claude down" 15.5K, "is gemini down" 2.6K, "is
   * grok down" 1.5K. Google Trends shows the rest near zero.
   */
  hasPage: boolean;
  feed: AiFeed;
}

export const AI_SERVICES: Readonly<Record<AiServiceId, AiService>> = {
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    maker: "openAI",
    statusUrl: "https://status.openai.com/",
    hasPage: true,
    feed: {
      kind: "incident-io",
      feedUrl: "https://status.openai.com/feed.rss",
      incidentsUrl: "https://status.openai.com/api/v2/incidents.json",
      parts: [
        "Conversations",
        "File uploads",
        "Voice mode",
        "Image Generation",
        "Deep Research",
        "ChatGPT Work",
      ],
      title: /chatgpt/i,
      coreParts: ["Conversations"],
    },
  },
  claude: {
    id: "claude",
    name: "Claude",
    maker: "anthropic",
    statusUrl: "https://status.claude.com/",
    hasPage: true,
    feed: {
      kind: "statuspage-atom",
      feedUrl: "https://status.claude.com/history.atom",
    },
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    maker: "google",
    statusUrl: "https://www.google.com/appsstatus/dashboard/",
    hasPage: true,
    feed: {
      kind: "google",
      feedUrl: "https://www.google.com/appsstatus/dashboard/incidents.json",
      productId: "npdyhgECDJ6tB66MxXyo",
    },
  },
  grok: {
    id: "grok",
    name: "Grok",
    maker: "xAI",
    statusUrl: "https://status.x.ai/",
    hasPage: true,
    feed: {
      kind: "xai",
      feedUrl: "https://status.x.ai/feed.xml",
      partPrefix: "Grok: ",
    },
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    maker: "deepSeek",
    statusUrl: "https://status.deepseek.com/",
    hasPage: false,
    feed: {
      kind: "flashduty",
      feedUrl: "https://status.deepseek.com/feed.rss",
    },
  },
  perplexity: {
    id: "perplexity",
    name: "Perplexity",
    maker: "perplexity",
    statusUrl: "https://status.perplexity.com/",
    hasPage: false,
    feed: {
      kind: "incident-io",
      feedUrl: "https://status.perplexity.com/feed.rss",
      incidentsUrl: "https://status.perplexity.com/api/v2/incidents.json",
      parts: null,
      title: null,
      coreParts: ["Website", "App"],
    },
  },
};

/** The AIs with an own address, in display order. */
export const AI_SERVICE_PAGES: readonly AiService[] = AI_SERVICE_IDS.map(
  (id) => AI_SERVICES[id],
).filter((service) => service.hasPage);

/** Locale-less address of an AI's page. */
export function aiServicePath(id: AiServiceId): string {
  return `/status/${id}`;
}

export function findAiServicePage(slug: string): AiService | undefined {
  return AI_SERVICE_PAGES.find((service) => service.id === slug);
}
