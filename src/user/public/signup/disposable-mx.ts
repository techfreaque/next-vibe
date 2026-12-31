/** Cached MX lookups for disposable mail and signup deliverability.
 * Transient MX lookup errors fail open. A domain without MX is undeliverable. */

import "server-only";

import { resolve4, resolve6, resolveMx } from "node:dns/promises";

import { DISPOSABLE_MX_HOSTS, DISPOSABLE_MX_IPS } from "./disposable-mx-hosts";
import {
  disposableEmailDomain,
  emailDomain,
  isDisposableEmail,
  isDisposableMxHost,
  isMajorMxHost,
} from "./email-identity";

export const MX_LOOKUP_TIMEOUT_MS = 2500;
export const MX_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MX_CACHE_MAX_ENTRIES = 5000;

/** Returns the MX hosts of a domain; may reject (treated as "unknown") */
export type MxResolver = (domain: string) => Promise<string[]>;

/** Returns the IPv4 addresses of an MX host; may reject (treated as "unknown") */
export type MxAddressResolver = (host: string) => Promise<string[]>;

/** Reserved TLDs (RFC 2606/6761) never resolve: no DNS round trip for them */
const RESERVED_TLDS: ReadonlySet<string> = new Set([
  "invalid",
  "test",
  "localhost",
  "example",
  "local",
]);

/** DNS answers that definitively mean "no mail servers" (cacheable, not errors) */
const NO_MX_CODES: ReadonlySet<string> = new Set(["ENOTFOUND", "ENODATA"]);

const defaultResolver: MxResolver = async (domain) => {
  if (RESERVED_TLDS.has(domain.split(".").at(-1) ?? "")) {
    return [];
  }
  return resolveMx(domain).then(
    (records) => records.map((r) => r.exchange),
    (error: Error) =>
      "code" in error &&
      typeof error.code === "string" &&
      NO_MX_CODES.has(error.code)
        ? []
        : Promise.reject(error),
  );
};

const defaultAddressResolver: MxAddressResolver = async (host) => {
  if (RESERVED_TLDS.has(host.split(".").at(-1) ?? "")) {
    return [];
  }
  return resolve4(host).then(
    (addresses) => addresses,
    (error: Error) =>
      "code" in error &&
      typeof error.code === "string" &&
      NO_MX_CODES.has(error.code)
        ? []
        : Promise.reject(error),
  );
};

let activeResolver: MxResolver = defaultResolver;
let activeAddressResolver: MxAddressResolver = defaultAddressResolver;
const cache = new Map<string, { hosts: string[]; expiresAt: number }>();
const addressCache = new Map<string, { hosts: string[]; expiresAt: number }>();

/** Swap the MX (and MX host address) resolvers (tests). null restores real
 * DNS. Clears both caches. */
export function setMxResolverForTests(
  resolver: MxResolver | null,
  addressResolver: MxAddressResolver | null = null,
): void {
  activeResolver = resolver ?? defaultResolver;
  activeAddressResolver = addressResolver ?? defaultAddressResolver;
  cache.clear();
  addressCache.clear();
}

/** Resolver answer, or null on error/timeout */
async function lookup(
  resolver: (name: string) => Promise<string[]>,
  name: string,
): Promise<string[] | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), MX_LOOKUP_TIMEOUT_MS);
  });
  const answer = resolver(name).then(
    (hosts) => hosts,
    () => null,
  );
  const result = await Promise.race([answer, timeout]);
  clearTimeout(timer);
  return result;
}

async function cachedLookup(
  store: Map<string, { hosts: string[]; expiresAt: number }>,
  resolver: (name: string) => Promise<string[]>,
  name: string,
): Promise<string[] | null> {
  const key = name.toLowerCase().replace(/\.$/, "");
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.hosts;
  }
  const hosts = await lookup(resolver, key);
  if (hosts !== null) {
    if (store.size >= MX_CACHE_MAX_ENTRIES) {
      store.clear();
    }
    store.set(key, { hosts, expiresAt: now + MX_CACHE_TTL_MS });
  }
  return hosts;
}

export async function cachedMx(domain: string): Promise<string[] | null> {
  return await cachedLookup(cache, activeResolver, domain);
}

/** IPv4 addresses of the MX hosts that are not run by a major provider,
 * sorted. Hosts whose lookup failed contribute nothing. */
async function independentMxAddresses(hosts: string[]): Promise<string[]> {
  const own = hosts.filter(
    (host) => host !== "." && host !== "" && !isMajorMxHost(host),
  );
  const answers = await Promise.all(
    own.map((host) => cachedLookup(addressCache, activeAddressResolver, host)),
  );
  return [...new Set(answers.flatMap((answer) => answer ?? []))].toSorted();
}

/** A temp-mail MX by host name, or by the IP behind a per-domain host name */
async function isDisposableMxSet(hosts: string[]): Promise<boolean> {
  return (
    hosts.some(isDisposableMxHost) ||
    (await independentMxAddresses(hosts)).some((ip) =>
      DISPOSABLE_MX_IPS.has(ip),
    )
  );
}

export async function hasDisposableMx(domain: string): Promise<boolean> {
  const hosts = await cachedMx(domain);
  return hosts ? await isDisposableMxSet(hosts) : false;
}

/**
 * Free catch-all email forwarding MX services that farms pair with bulk
 * throwaway domains to pass email verification while evading per-IP MX
 * linking (`isMajorMxHost` skips them).
 */
const CATCH_ALL_FORWARDING_MX_PROVIDERS: readonly {
  readonly key: string;
  readonly suffix: string;
}[] = [
  { key: "cloudflare", suffix: "mx.cloudflare.net" },
  { key: "improvmx", suffix: "improvmx.com" },
  { key: "forwardemail", suffix: "forwardemail.net" },
];

/**
 * Second-level TLD families evidenced in bulk catch-all signup waves
 * (prod 2026-12-20: 254 signups across 125 .my.id / .biz.id domains on
 * Cloudflare Email Routing; 0 paying or active legitimate users in prior
 * history). Never blocks signups - only links accounts on these TLD+MX
 * families into one shared monthly free pool.
 */
const FARMED_FORWARDING_DOMAIN_SUFFIXES: readonly string[] = [
  "my.id",
  "biz.id",
  "web.id",
];

function forwardingFamily(domain: string): string | undefined {
  return FARMED_FORWARDING_DOMAIN_SUFFIXES.find(
    (suffix) =>
      domain.endsWith(`.${suffix}`) && domain.length > suffix.length + 1,
  );
}

type MailNetworkKey = `${"mx" | "mx-disposable" | "mx-fwd"}:${string}`;

/** The forwarding service that takes all mail of these MX hosts, if any. */
function forwardingProvider(hosts: readonly string[]): string | null {
  if (!hosts.length) {
    return null;
  }
  const provider = CATCH_ALL_FORWARDING_MX_PROVIDERS.find(({ suffix }) =>
    hosts.every((host) => {
      const clean = host.toLowerCase().replace(/\.$/, "");
      return clean === suffix || clean.endsWith(`.${suffix}`);
    }),
  );
  return provider?.key ?? null;
}

/** Whether a forwarding service takes the mail: any address of the domain
 * works without a mailbox behind it. An MX lookup that failed counts as no. */
export async function usesForwardingMx(domain: string): Promise<boolean> {
  return forwardingProvider((await cachedMx(domain)) ?? []) !== null;
}

function forwardingFamilyPoolKey(
  family: string,
  hosts: readonly string[],
): MailNetworkKey | null {
  const provider = forwardingProvider(hosts);
  if (!provider) {
    return null;
  }
  // The recorded cross-family wave used Cloudflare Email Routing.
  return provider === "cloudflare"
    ? "mx-fwd:cloudflare"
    : `mx-fwd:${provider}:${family}`;
}

export async function forwardingMailNetworkKey(
  domain: string,
): Promise<MailNetworkKey | null> {
  const normalized = domain.toLowerCase().replace(/\.$/, "");
  const family = forwardingFamily(normalized);
  if (!family) {
    return null;
  }
  const key = forwardingFamilyPoolKey(
    family,
    (await cachedMx(normalized)) ?? [],
  );
  return key === "mx-fwd:cloudflare" ? key : null;
}

/**
 * Mail network of a domain: `mx:<ip>` for the lowest IPv4 address its MX
 * hosts resolve to, when those hosts are not run by a major provider
 * (major-mx-hosts.ts). Domains that share a self-run mail server share the
 * key, which links their accounts' free credit pools (related-pool.ts).
 * Also links bulk catch-all forwarding domains on evidenced throwaway TLD
 * families (`mx-fwd:<provider>:<family>`, or the shared Cloudflare pool).
 * Returns null for other major providers,
 * missing MX and DNS failures.
 */
export async function mailNetworkKey(
  domain: string,
): Promise<MailNetworkKey | null> {
  const normalized = domain.toLowerCase().replace(/\.$/, "");
  const listedDomain = disposableEmailDomain(normalized);
  const hosts = await cachedMx(normalized);
  if (!hosts?.length) {
    return listedDomain ? `mx-disposable:${listedDomain}` : null;
  }
  const disposableHost = [...DISPOSABLE_MX_HOSTS].find((suffix) =>
    hosts.some((host) => {
      const candidate = host.toLowerCase().replace(/\.$/, "");
      return candidate === suffix || candidate.endsWith(`.${suffix}`);
    }),
  );
  if (disposableHost || listedDomain) {
    return `mx-disposable:${disposableHost ?? listedDomain ?? normalized}`;
  }
  const family = forwardingFamily(normalized);
  const forwarding = family ? forwardingFamilyPoolKey(family, hosts) : null;
  if (forwarding || hosts.some(isMajorMxHost)) {
    return forwarding;
  }
  const addresses = await independentMxAddresses(hosts);
  const knownDisposableAddress = addresses.find((ip) =>
    DISPOSABLE_MX_IPS.has(ip),
  );
  if (knownDisposableAddress) {
    return `mx-disposable:${knownDisposableAddress}`;
  }
  const [first] = addresses;
  return first ? `mx:${first}` : null;
}

async function hasAddress(domain: string): Promise<boolean> {
  const answers = await Promise.allSettled([
    resolve4(domain),
    resolve6(domain),
  ]);
  return answers.some((answer) => {
    if (answer.status === "fulfilled") {
      return answer.value.length > 0;
    }
    if (!(answer.reason instanceof Error)) {
      return true;
    }
    const error = answer.reason;
    return !(
      "code" in error &&
      typeof error.code === "string" &&
      NO_MX_CODES.has(error.code)
    );
  });
}

export type UndeliverableDomainReason =
  | "null-mx"
  | "no-mx"
  | "no-mx-or-address";

/**
 * Explicit null MX rejects mail, and so does a domain without MX. RFC 5321
 * lets an A/AAAA record stand in for MX, but in practice those are parked or
 * typo domains: of 339 domains with a confirmed account on 2026-12-20 only
 * one (a temp-mail domain) had no MX, while the codes queued for days went to
 * A-only typo and parked domains (iclound.com, sharefile.site, ghoat.com).
 * The A/AAAA lookup only names the reason. DNS errors still fail open.
 */
export async function signupDomainStatus(
  domain: string,
  addressLookup = hasAddress,
  reportUndeliverable?: (reason: UndeliverableDomainReason) => void,
): Promise<"ok" | "disposable" | "undeliverable"> {
  const hosts = await cachedMx(domain);
  if (hosts === null) {
    return "ok";
  }
  if (await isDisposableMxSet(hosts)) {
    return "disposable";
  }
  if (hosts.length) {
    if (hosts.some((host) => host !== "." && host !== "")) {
      return "ok";
    }
    reportUndeliverable?.("null-mx");
    return "undeliverable";
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const implicitMx = await Promise.race([
      addressLookup(domain),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(true), MX_LOOKUP_TIMEOUT_MS);
      }),
    ]);
    reportUndeliverable?.(implicitMx ? "no-mx" : "no-mx-or-address");
    return "undeliverable";
  } catch {
    reportUndeliverable?.("no-mx");
    return "undeliverable";
  } finally {
    clearTimeout(timer);
  }
}

/** MX check for a full email address (false when it has no domain) */
export async function isDisposableEmailByMx(email: string): Promise<boolean> {
  const domain = emailDomain(email);
  return domain ? hasDisposableMx(domain) : false;
}

/**
 * The one address screen for signup and every address change: a listed or
 * temp-mail domain is "disposable", a domain that cannot receive mail
 * (null MX, no MX) is "undeliverable". Nothing is mailed before it passes.
 */
export async function screenEmailAddress(
  email: string,
  reportUndeliverable?: (reason: UndeliverableDomainReason) => void,
): Promise<"ok" | "disposable" | "undeliverable"> {
  if (isDisposableEmail(email)) {
    return "disposable";
  }
  const domain = emailDomain(email);
  return domain
    ? signupDomainStatus(domain, undefined, reportUndeliverable)
    : "undeliverable";
}
