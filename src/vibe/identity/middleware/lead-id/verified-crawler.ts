/**
 * Verified search & social crawler detection for lead-id middleware.
 *
 * Prevents verified crawlers (Googlebot, Bingbot, Applebot, DuckDuckBot,
 * YandexBot, Baiduspider, Meta/Facebook, PetalBot, etc.) from creating guest
 * lead rows or lead cookies while still serving them full SSR HTML.
 *
 * Verification is two-factor (User-Agent + IP proof) so spoofed UAs
 * can never bypass guest pooling or anti-farming protections:
 *  1. Fast path (synchronous, <0.02ms): official published CIDR blocks
 *     (Google, Bing, Apple, Meta, DuckDuckGo).
 *  2. Cached FCrDNS (reverse PTR suffix match + forward A/AAAA confirmation
 *     back to the exact client IP), bounded by a tight timeout and deduplicated
 *     across concurrent requests from the same IP.
 * Self-declared crawlers (UA only) get pages without a guest lead through a
 * separate path that never grants anything else.
 */

import "server-only";

import { resolve4, resolve6, reverse } from "node:dns/promises";

import type { NextRequest } from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { BotFamily } from "@/leads/analytics/enum";

import { isPrivateAddress } from "../../../core/utils/ssrf-guard";
import { isAnonymousDocumentRead } from "../../../platforms/web/middleware/public-document";
import { parseIp } from "../../lead/ip-key";
import {
  APPLE_CRAWLER_CIDRS,
  BING_CRAWLER_CIDRS,
  canonicalIp,
  type CompiledCidrSet,
  DUCKDUCKGO_CRAWLER_CIDRS,
  GOOGLE_CRAWLER_CIDRS,
  matchesCidrSet,
  META_CRAWLER_CIDRS,
} from "./crawler-ranges";

export type BotFamilyValue = (typeof BotFamily)[keyof typeof BotFamily];

export type VerifiedCrawlerId =
  | "google"
  | "bing"
  | "apple"
  | "duckassist"
  | "duckduckgo"
  | "yandex"
  | "baidu"
  | "meta"
  | "petal"
  | "ahrefs"
  | "semrush"
  | "dotbot"
  | "twitter"
  | "linkedin";

export interface VerifiedCrawlerRule {
  readonly id: VerifiedCrawlerId;
  /** Matches BOT_FAMILY_PATTERNS in src/leads/analytics/bot-sql.ts. */
  readonly botFamily: BotFamilyValue;
  readonly uaPattern: RegExp;
  readonly cidrs?: CompiledCidrSet;
  /** Lowercased domain suffixes without leading dot, checked on label boundary. */
  readonly ptrSuffixes: readonly string[];
}

export interface VerifiedCrawlerMatch {
  readonly id: VerifiedCrawlerId;
  readonly botFamily: BotFamilyValue;
  readonly method: "cidr" | "fcrdns" | "cache";
}

export interface CrawlerDnsResolver {
  reverse(ip: string): Promise<string[]>;
  resolve4(hostname: string): Promise<string[]>;
  resolve6(hostname: string): Promise<string[]>;
}

export interface VerifyCrawlerOptions {
  /** Maximum time to wait for FCrDNS before failing closed (ms). */
  timeoutMs?: number;
  dnsResolver?: CrawlerDnsResolver;
  now?: () => number;
  cache?: VerifiedCrawlerCache;
}

interface CacheEntry {
  verified: boolean;
  expiresAt: number;
}

export interface VerifiedCrawlerCache {
  entries: Map<string, CacheEntry>;
  pending: Map<string, Promise<boolean>>;
}

declare global {
  var __vibeVerifiedCrawlerCache: VerifiedCrawlerCache | undefined;
}

const DEFAULT_DNS_TIMEOUT_MS = 150;
const POSITIVE_TTL_MS = 24 * 60 * 60 * 1000;
const NEGATIVE_TTL_MS = 10 * 60 * 1000;
const TIMEOUT_NEGATIVE_TTL_MS = 30 * 1000;
const MAX_CACHE_ENTRIES = 10_000;
const MAX_PTR_HOSTNAMES = 3;

const defaultDnsResolver: CrawlerDnsResolver = {
  reverse,
  resolve4,
  resolve6,
};

/**
 * Ordered crawler rules. BotFamily assignments mirror BOT_FAMILY_PATTERNS in
 * src/leads/analytics/bot-sql.ts so analytics buckets stay consistent.
 */
export const VERIFIED_CRAWLER_RULES: readonly VerifiedCrawlerRule[] = [
  {
    id: "meta",
    botFamily: BotFamily.META,
    uaPattern:
      /facebookexternalhit|meta-externalagent|meta-externalfetcher|meta-webindexer|facebookcatalog|facebookbot/i,
    cidrs: META_CRAWLER_CIDRS,
    ptrSuffixes: ["fbsv.net", "tfbnw.net"],
  },
  {
    id: "google",
    botFamily: BotFamily.GOOGLE,
    uaPattern:
      /googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|storebot-google|apis-google|feedfetcher-google|google-read-aloud|google-site-verification/i,
    cidrs: GOOGLE_CRAWLER_CIDRS,
    ptrSuffixes: ["googlebot.com", "google.com"],
  },
  {
    id: "bing",
    botFamily: BotFamily.BING,
    uaPattern: /bingbot|bingpreview|msnbot|adidxbot/i,
    cidrs: BING_CRAWLER_CIDRS,
    ptrSuffixes: ["search.msn.com"],
  },
  {
    id: "apple",
    botFamily: BotFamily.OTHER_AI,
    uaPattern: /applebot/i,
    cidrs: APPLE_CRAWLER_CIDRS,
    ptrSuffixes: ["applebot.apple.com"],
  },
  {
    id: "duckassist",
    botFamily: BotFamily.OTHER_AI,
    uaPattern: /duckassistbot/i,
    cidrs: DUCKDUCKGO_CRAWLER_CIDRS,
    ptrSuffixes: ["duckduckgo.com"],
  },
  {
    id: "duckduckgo",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /duckduckbot/i,
    cidrs: DUCKDUCKGO_CRAWLER_CIDRS,
    ptrSuffixes: ["duckduckgo.com"],
  },
  {
    id: "yandex",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /yandex/i,
    ptrSuffixes: ["yandex.ru", "yandex.net", "yandex.com"],
  },
  {
    id: "baidu",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /baiduspider/i,
    ptrSuffixes: ["baidu.com", "baidu.jp"],
  },
  {
    id: "petal",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /petalbot/i,
    ptrSuffixes: ["petalsearch.com", "aspiegel.com"],
  },
  {
    id: "ahrefs",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /ahrefsbot/i,
    ptrSuffixes: ["ahrefs.com", "ahrefs.net"],
  },
  {
    id: "semrush",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /semrushbot/i,
    ptrSuffixes: ["semrush.com"],
  },
  {
    id: "dotbot",
    botFamily: BotFamily.OTHER_BOT,
    uaPattern: /dotbot/i,
    ptrSuffixes: ["moz.com"],
  },
  {
    id: "twitter",
    botFamily: BotFamily.SOCIAL_PREVIEW,
    uaPattern: /twitterbot/i,
    ptrSuffixes: ["twttr.com"],
  },
  {
    id: "linkedin",
    botFamily: BotFamily.SOCIAL_PREVIEW,
    uaPattern: /linkedinbot/i,
    ptrSuffixes: ["linkedin.com"],
  },
];

export function createVerifiedCrawlerCache(): VerifiedCrawlerCache {
  return { entries: new Map(), pending: new Map() };
}

function defaultCache(): VerifiedCrawlerCache {
  globalThis.__vibeVerifiedCrawlerCache ??= createVerifiedCrawlerCache();
  return globalThis.__vibeVerifiedCrawlerCache;
}

export function clearVerifiedCrawlerCache(): void {
  if (globalThis.__vibeVerifiedCrawlerCache) {
    globalThis.__vibeVerifiedCrawlerCache.entries.clear();
    globalThis.__vibeVerifiedCrawlerCache.pending.clear();
  }
}

/** Pure synchronous UA lookup: returns the matching rule or null. */
export function matchVerifiedCrawlerRule(
  userAgent: string | null | undefined,
): VerifiedCrawlerRule | null {
  if (!userAgent) {
    return null;
  }
  for (const rule of VERIFIED_CRAWLER_RULES) {
    if (rule.uaPattern.test(userAgent)) {
      return rule;
    }
  }
  return null;
}

interface DeclaredCrawlerRequest {
  crawler: string;
  botFamily: BotFamilyValue;
  scope: "carried-lead" | "outside-anonymous-read" | "anonymous-document";
}

function declaredCrawlerScope(
  request: NextRequest,
): DeclaredCrawlerRequest["scope"] {
  if (request.cookies.has(LEAD_ID_COOKIE_NAME)) {
    return "carried-lead";
  }
  if (!isAnonymousDocumentRead(request)) {
    return "outside-anonymous-read";
  }
  // Every page renders without a lead for crawlers (verified search crawlers
  // have read the whole site this way). A crawler read never needs a guest
  // identity: it cannot chat or spend credits, and each lead it created took
  // a pool connection (prod 2026-12-07 13:11 UTC: 555 declared-crawler leads
  // in one hour on one node, mostly /threads/incognito/new and /user/login, starved
  // the 8-connection pool and failed 603 real guest lead creations).
  return "anonymous-document";
}

/**
 * Crawlers that name themselves in the User-Agent. Named tokens only, so a
 * real browser never matches (no bare "bot"/"preview", which also match
 * device names such as Cubot and in-app browsers such as Pinterest).
 * Families mirror BOT_FAMILY_PATTERNS in src/leads/analytics/bot-sql.ts.
 */
const declaredCrawlerRules: readonly {
  botFamily: BotFamilyValue;
  pattern: RegExp;
}[] = [
  {
    botFamily: BotFamily.OPENAI,
    pattern: /(?:^|[\s;(])(gptbot|oai-searchbot|chatgpt-user)(?=\/|[\s;)]|$)/i,
  },
  {
    botFamily: BotFamily.ANTHROPIC,
    pattern:
      /(?:^|[\s;(])(claudebot|claude-web|claude-user|claude-searchbot|anthropic-ai)(?=\/|[\s;)]|$)/i,
  },
  {
    botFamily: BotFamily.PERPLEXITY,
    pattern: /(?:^|[\s;(])(perplexitybot|perplexity-user)(?=\/|[\s;)]|$)/i,
  },
  {
    botFamily: BotFamily.OTHER_AI,
    pattern:
      /(?:^|[\s;(])(bytespider|elevenlabscrawler|amazonbot|ccbot|cohere-ai|youbot|diffbot|ai2bot|mistralai-user|timpibot|imagesiftbot)(?=\/|[\s;)]|$)/i,
  },
  {
    botFamily: BotFamily.OTHER_BOT,
    pattern: /(?:^|[\s;(])(dotbot|exasearchbot)(?=\/|[\s;)]|$)/i,
  },
  {
    // Crawlers whose product token has no bot/crawler/spider suffix or puts
    // it after a space. Prod 2026-12-11: 335 of 428 crawler guest leads in
    // 24 h were ibou-search, the rest Sogou, HubSpot, Snap and Andi.
    // Prod 2026-12-18 (7 days): Barkrowler (babbar.tech, 727 leads) and
    // Tendbble-Enrichment (572) still got guest leads.
    botFamily: BotFamily.OTHER_BOT,
    pattern:
      /(?:^|[\s;(])(ibou-search|sogou web spider|hubspot crawler|snap url preview service|andi-user|barkrowler|tendbble-enrichment)(?=\/|[\s;)]|$)/i,
  },
  {
    botFamily: BotFamily.AUTOMATION,
    pattern: /(?:^|\s)(headlesschrome)(?=\/)/i,
  },
];

/**
 * Any other self-declared crawler product token: "<Name>bot/1.0",
 * "<Name>Crawler/2", "(compatible; <Name>Spider; ...)". The token must be a
 * product (followed by "/") or follow "compatible;", never a device model.
 */
const selfDeclaredCrawlerToken =
  /(?:(?:^|[\s;(])([a-z][\w.-]*?(?:bot|crawler|spider))\/|compatible;\s*([a-z][\w.-]*?(?:bot|crawler|spider))(?=[\s;)/]|$))/i;

/** Crawler name and analytics family when the User-Agent declares a crawler. */
export function matchDeclaredCrawler(
  userAgent: string | null | undefined,
): { crawler: string; botFamily: BotFamilyValue } | null {
  if (!userAgent) {
    return null;
  }
  for (const { botFamily, pattern } of declaredCrawlerRules) {
    const crawler = pattern.exec(userAgent)?.[1]?.toLowerCase();
    if (crawler) {
      return { crawler, botFamily };
    }
  }
  // Search, SEO and social crawlers that are also network-verifiable
  // (Googlebot, Bingbot, ...). The UA alone only decides "no guest lead";
  // verification still decides anything that trusts the crawler.
  const verifiable = matchVerifiedCrawlerRule(userAgent);
  if (verifiable) {
    return { crawler: verifiable.id, botFamily: verifiable.botFamily };
  }
  const token = selfDeclaredCrawlerToken.exec(userAgent);
  const crawler = (token?.[1] ?? token?.[2])?.toLowerCase();
  return crawler ? { crawler, botFamily: BotFamily.OTHER_BOT } : null;
}

/** UA recognition applies everywhere. Lead bypass is limited to anonymous document reads. */
export function describeDeclaredCrawlerRequest(
  request: NextRequest,
): DeclaredCrawlerRequest | null {
  const declared = matchDeclaredCrawler(request.headers.get("user-agent"));
  return declared
    ? { ...declared, scope: declaredCrawlerScope(request) }
    : null;
}

/** Strict DNS label-boundary suffix match (rejects "evilgooglebot.com"). */
export function matchesPtrSuffix(
  hostname: string,
  suffixes: readonly string[],
): boolean {
  const normalized = hostname.trim().toLowerCase().replace(/\.$/, "");
  if (!normalized) {
    return false;
  }
  return suffixes.some(
    (suffix) => normalized === suffix || normalized.endsWith(`.${suffix}`),
  );
}

function setCached(
  cache: VerifiedCrawlerCache,
  key: string,
  verified: boolean,
  ttlMs: number,
  nowMs: number,
): void {
  if (cache.entries.size >= MAX_CACHE_ENTRIES && !cache.entries.has(key)) {
    const oldestKey = cache.entries.keys().next().value;
    if (oldestKey !== undefined) {
      cache.entries.delete(oldestKey);
    }
  }
  cache.entries.set(key, { verified, expiresAt: nowMs + ttlMs });
}

async function runWithTimeout<T>(
  work: Promise<T>,
  timeoutMs: number,
): Promise<{ timedOut: true } | { timedOut: false; value: T }> {
  if (timeoutMs <= 0) {
    return { timedOut: true };
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<{ timedOut: true }>((resolve) => {
    timer = setTimeout(() => resolve({ timedOut: true }), timeoutMs);
  });
  try {
    return await Promise.race([
      work.then((value) => ({ timedOut: false as const, value })),
      timeoutPromise,
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

async function performFcrdns(
  lookupIp: string,
  canonical: string,
  ipVersion: 4 | 6,
  ptrSuffixes: readonly string[],
  resolver: CrawlerDnsResolver,
): Promise<boolean> {
  let hostnames: string[];
  try {
    hostnames = await resolver.reverse(lookupIp);
  } catch {
    return false;
  }

  const matchingHosts = hostnames
    .map((h) => h.trim().replace(/\.$/, ""))
    .filter((h) => matchesPtrSuffix(h, ptrSuffixes))
    .slice(0, MAX_PTR_HOSTNAMES);

  for (const host of matchingHosts) {
    let resolvedIps: string[];
    try {
      resolvedIps =
        ipVersion === 4
          ? await resolver.resolve4(host)
          : await resolver.resolve6(host);
    } catch {
      continue;
    }
    for (const candidate of resolvedIps) {
      const parsedCandidate = parseIp(candidate);
      if (parsedCandidate && canonicalIp(parsedCandidate) === canonical) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Verify that (userAgent, ipAddress) belongs to a legitimate crawler.
 * Never trusts UA alone; fails closed on missing/private IPs or DNS timeouts.
 */
export async function verifyCrawler(
  userAgent: string | null | undefined,
  ipAddress: string | null | undefined,
  options?: VerifyCrawlerOptions,
): Promise<VerifiedCrawlerMatch | null> {
  const rule = matchVerifiedCrawlerRule(userAgent);
  if (!rule || !ipAddress) {
    return null;
  }

  const parsed = parseIp(ipAddress);
  if (!parsed) {
    return null;
  }

  // Never treat loopback/private addresses as public search crawlers.
  const lookupIp = parsed.v === 4 ? parsed.octets.join(".") : ipAddress.trim();
  if (isPrivateAddress(lookupIp)) {
    return null;
  }

  // Fast path: official published CIDR blocks (0ms, zero network I/O).
  if (rule.cidrs && matchesCidrSet(parsed, rule.cidrs)) {
    return { id: rule.id, botFamily: rule.botFamily, method: "cidr" };
  }

  if (rule.ptrSuffixes.length === 0) {
    return null;
  }

  const canonical = canonicalIp(parsed);
  const cache = options?.cache ?? defaultCache();
  const now = options?.now ?? Date.now;
  const cacheKey = `${rule.id}:${canonical}`;
  const nowMs = now();

  const cached = cache.entries.get(cacheKey);
  if (cached && cached.expiresAt > nowMs) {
    return cached.verified
      ? { id: rule.id, botFamily: rule.botFamily, method: "cache" }
      : null;
  }

  const timeoutMs = options?.timeoutMs ?? DEFAULT_DNS_TIMEOUT_MS;
  const resolver = options?.dnsResolver ?? defaultDnsResolver;

  let lookup = cache.pending.get(cacheKey);
  if (!lookup) {
    lookup = performFcrdns(
      lookupIp,
      canonical,
      parsed.v,
      rule.ptrSuffixes,
      resolver,
    )
      .then((verified) => {
        setCached(
          cache,
          cacheKey,
          verified,
          verified ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS,
          now(),
        );
        return verified;
      })
      .finally(() => {
        if (cache.pending.get(cacheKey) === lookup) {
          cache.pending.delete(cacheKey);
        }
      });
    cache.pending.set(cacheKey, lookup);
  }

  const outcome = await runWithTimeout(lookup, timeoutMs);
  if (outcome.timedOut) {
    setCached(cache, cacheKey, false, TIMEOUT_NEGATIVE_TTL_MS, now());
    return null;
  }

  return outcome.value
    ? { id: rule.id, botFamily: rule.botFamily, method: "fcrdns" }
    : null;
}
