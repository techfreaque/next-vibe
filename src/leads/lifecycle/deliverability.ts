import "server-only";

import { Resolver } from "node:dns/promises";
import { connect, isIP } from "node:net";

import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";

import { cachedMx, hasDisposableMx } from "@/user/public/signup/disposable-mx";
import {
  emailDomain,
  isDisposableEmailDomain,
} from "@/user/public/signup/email-identity";

export type LifecycleDomainStatus = "reachable" | "disposable" | "unreachable";
export type CheckLifecycleDomain = (
  email: string,
) => Promise<LifecycleDomainStatus>;

const TIMEOUT_MS = 2500;
export const DOMAIN_RECHECK_MS = 60 * 60 * 1000;
const MAX_DOMAINS = 5000;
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

async function resolveAddresses(host: string): Promise<string[]> {
  const [v4, v6] = await Promise.all([
    resolver.resolve4(host).catch(() => []),
    resolver.resolve6(host).catch(() => []),
  ]);
  return [...v4, ...v6];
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
    { expiresAt: number; status: Promise<LifecycleDomainStatus> }
  >();

  async function check(domain: string): Promise<LifecycleDomainStatus> {
    const hosts = await mx(domain);
    if (hosts === null) {
      return "unreachable";
    }
    if (hosts.length && (await disposableMx(domain))) {
      return "disposable";
    }
    // No MX means SMTP can use the domain's A/AAAA records. Null MX opts out.
    const mailHosts = hosts.length
      ? hosts.filter((host) => host && host !== ".")
      : [domain];
    const groups = await Promise.all(mailHosts.map(addresses));
    const targets = [...new Set(groups.flat())].filter((ip) => {
      const family = isIP(ip);
      return (
        (family === 4 || (family === 6 && /^[23]/i.test(ip))) &&
        !isPrivateAddress(ip)
      );
    });
    const reachable = (
      await Promise.all(targets.map((target) => probe(target)))
    ).some(Boolean);
    return reachable ? "reachable" : "unreachable";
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
      return cached.status;
    }
    if (domains.size >= MAX_DOMAINS) {
      const oldest = domains.keys().next().value;
      if (oldest !== undefined) {
        domains.delete(oldest);
      }
    }
    const status = check(domain);
    domains.set(domain, { status, expiresAt: now + DOMAIN_RECHECK_MS });
    return status;
  };
}

export const checkLifecycleDomain = createLifecycleDomainCheck();
