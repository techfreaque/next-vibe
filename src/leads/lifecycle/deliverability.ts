import "server-only";

import { Resolver } from "node:dns/promises";
import { connect, isIP } from "node:net";

import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";

import { cachedMx, hasDisposableMx } from "@/user/public/signup/disposable-mx";
import {
  emailDomain,
  isDisposableEmailDomain,
  isMajorMxHost,
} from "@/user/public/signup/email-identity";

export type LifecycleDomainStatus = "reachable" | "disposable" | "unreachable";
export type CheckLifecycleDomain = (
  email: string,
) => Promise<LifecycleDomainStatus>;

const TIMEOUT_MS = 2500;
export const DOMAIN_RECHECK_MS = 60 * 60 * 1000;
const MAX_DOMAINS = 5000;
/** Domain checks (DNS lookups and probes) in flight at once. */
const MAX_CONCURRENT_CHECKS = 4;
const resolver = new Resolver({ timeout: TIMEOUT_MS, tries: 1 });

function connectToMx(address: string): Promise<boolean> {
  return new Promise((resolve) => {
    // Use the checked IP directly so a second DNS answer cannot redirect the probe.
    const socket = connect({ host: address, port: 25 });
    const timer = setTimeout(() => finish(false), TIMEOUT_MS);
    function finish(connected: boolean): void {
      clearTimeout(timer);
      socket.destroy();
      resolve(connected);
    }
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
    socket.once("close", () => finish(false));
  });
}

/** DNS answers that definitively mean "this name has no such record". */
const NO_RECORD_CODES: ReadonlySet<string> = new Set(["ENOTFOUND", "ENODATA"]);

/** [] when the name has no such record, null when the lookup itself failed. */
async function lookupRecords(
  query: Promise<string[]>,
): Promise<string[] | null> {
  return await query.then(
    (records) => records,
    (error: Error) =>
      "code" in error &&
      typeof error.code === "string" &&
      NO_RECORD_CODES.has(error.code)
        ? []
        : null,
  );
}

/** Addresses of a mail host; null when the lookup itself failed (timeout,
 * SERVFAIL), so "no address" and "could not ask" stay apart. */
async function resolveAddresses(host: string): Promise<string[] | null> {
  const [v4, v6] = await Promise.all([
    lookupRecords(resolver.resolve4(host)),
    lookupRecords(resolver.resolve6(host)),
  ]);
  if (v4 === null && v6 === null) {
    return null;
  }
  return [...(v4 ?? []), ...(v6 ?? [])];
}

/** A check result, and whether it describes the domain (cached for every
 * recipient there) or only this attempt (our DNS lookup failed). */
interface DomainCheck {
  status: LifecycleDomainStatus;
  describesDomain: boolean;
}

export function createLifecycleDomainCheck({
  mx = cachedMx,
  addresses = resolveAddresses,
  probe = connectToMx,
  disposableMx = hasDisposableMx,
  disposableDomain = isDisposableEmailDomain,
}: {
  mx?: typeof cachedMx;
  addresses?: typeof resolveAddresses;
  probe?: typeof connectToMx;
  disposableMx?: typeof hasDisposableMx;
  disposableDomain?: typeof isDisposableEmailDomain;
} = {}): CheckLifecycleDomain {
  const domains = new Map<
    string,
    { expiresAt: number; result: Promise<DomainCheck> }
  >();
  // Uncached domains are checked a few at a time: each check fires an MX
  // lookup plus A/AAAA per mail host, and a cold container checking every
  // domain of a batch at once sent 59 lookups in 15 s, two of which every
  // upstream resolver dropped (prod S1 2026-12-19 18:25).
  let running = 0;
  const waiting: Array<() => void> = [];
  async function limited(domain: string): Promise<DomainCheck> {
    if (running >= MAX_CONCURRENT_CHECKS) {
      // The finishing check hands its slot over: running stays counted.
      await new Promise<void>((resolve) => {
        waiting.push(resolve);
      });
    } else {
      running += 1;
    }
    try {
      return await check(domain);
    } finally {
      const next = waiting.shift();
      if (next) {
        next();
      } else {
        running -= 1;
      }
    }
  }

  async function check(domain: string): Promise<DomainCheck> {
    const hosts = await mx(domain);
    if (hosts === null) {
      // Our lookup failed, not the domain: hold this recipient, ask again for
      // the next one. Cached for the hour, one failed lookup held every
      // gmail.com step (prod 2026-12-19 17:10, first run in a fresh
      // container under 82% host CPU steal: 532 gmail recipients deferred).
      return { status: "unreachable", describesDomain: false };
    }
    if (hosts.length && (await disposableMx(domain))) {
      return { status: "disposable", describesDomain: true };
    }
    // No MX means SMTP can use the domain's A/AAAA records. Null MX opts out.
    const mailHosts = hosts.length
      ? hosts.filter((host) => host && host !== ".")
      : [domain];
    // Mailbox providers and hosters (major-mx-hosts.ts) accept mail for every
    // domain they host: a socket to them tests our own network, not the
    // recipient (same reasoning as mailNetworkKey in disposable-mx.ts).
    if (hosts.length && mailHosts.length && mailHosts.every(isMajorMxHost)) {
      return { status: "reachable", describesDomain: true };
    }
    const groups = await Promise.all(mailHosts.map(addresses));
    if (groups.length && groups.every((group) => group === null)) {
      return { status: "unreachable", describesDomain: false };
    }
    const targets = [...new Set(groups.flatMap((group) => group ?? []))].filter(
      (ip) => {
        const family = isIP(ip);
        return (
          (family === 4 || (family === 6 && /^[23]/i.test(ip))) &&
          !isPrivateAddress(ip)
        );
      },
    );
    const reachable = (
      await Promise.all(targets.map((target) => probe(target)))
    ).some(Boolean);
    return {
      status: reachable ? "reachable" : "unreachable",
      describesDomain: true,
    };
  }

  return async (email) => {
    const domain = emailDomain(email);
    if (!domain) {
      return "unreachable";
    }
    if (disposableDomain(domain)) {
      return "disposable";
    }
    const now = Date.now();
    const cached = domains.get(domain);
    if (cached && cached.expiresAt > now) {
      return (await cached.result).status;
    }
    if (domains.size >= MAX_DOMAINS) {
      const oldest = domains.keys().next().value;
      if (oldest !== undefined) {
        domains.delete(oldest);
      }
    }
    // Concurrent recipients of one domain share the check in flight.
    const entry = {
      result: limited(domain),
      expiresAt: now + DOMAIN_RECHECK_MS,
    };
    domains.set(domain, entry);
    const result = await entry.result;
    if (!result.describesDomain && domains.get(domain) === entry) {
      domains.delete(domain);
    }
    return result.status;
  };
}

export const checkLifecycleDomain = createLifecycleDomainCheck();

/**
 * An address that confirmed a code we mailed to it has proven it receives our
 * mail, so a failed reachability check does not hold it. The port-25 probe
 * runs on the app node, not on the mail server that delivers, and fails where
 * the node's network filters port 25 (prod 2026-12-20: three confirmed
 * signups on self-run mail servers held for hours as unreachable, which kept
 * the overdue alert open). A later bounce still suppresses the address
 * (recipient-delivery.ts). Disposable stays disposable.
 */
export function lifecycleDeliveryStatus(
  status: LifecycleDomainStatus,
  provenDeliverable: boolean,
): LifecycleDomainStatus {
  return status === "unreachable" && provenDeliverable ? "reachable" : status;
}
