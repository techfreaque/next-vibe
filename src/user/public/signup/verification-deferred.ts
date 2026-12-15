import "server-only";

import { signupEnv } from "./env";
import { isMicrosoftConsumerMail } from "./microsoft-mail";

const envDeferredDomains: ReadonlySet<string> = new Set(
  signupEnv.SIGNUP_EMAIL_VERIFICATION_DEFERRED_DOMAINS?.toLowerCase()
    .split(",")
    .map((domain) => domain.trim())
    .filter(Boolean),
);
let deferredDomains = envDeferredDomains;

/** Swap the deferred domain list (tests). null restores the env list. */
export function setSignupVerificationDeferredDomainsForTests(
  domains: readonly string[] | null,
): void {
  deferredDomains = domains ? new Set(domains) : envDeferredDomains;
}

export function signupVerificationDeferredDomains(): string[] {
  return [...deferredDomains].filter((domain) =>
    isMicrosoftConsumerMail(`check@${domain}`),
  );
}

const COUNTRY_TLD_REGEX = /^[a-z]{2}$/;

export function isDeferredMicrosoftDomain(
  email: string,
  domains: ReadonlySet<string>,
): boolean {
  if (!isMicrosoftConsumerMail(email)) {
    return false;
  }
  const domain = email
    .slice(email.lastIndexOf("@") + 1)
    .trim()
    .toLowerCase();
  if (domains.has(domain)) {
    return true;
  }
  // Regional country-TLD consumer domains (e.g. live.cn, hotmail.fr,
  // outlook.com.br) route through the same Microsoft consumer MX and S3150
  // blocklist as their .com brand root (prod 2026-12-14 eykBXYKItfJeFv7b:
  // live.cn bounced S3150 while live.com was deferred). Non-ccTLD hosts such
  // as .example still require an exact entry.
  const [brand, ...suffix] = domain.split(".");
  if (!brand || !domains.has(`${brand}.com`)) {
    return false;
  }
  if (suffix.length === 1) {
    return COUNTRY_TLD_REGEX.test(suffix[0] ?? "");
  }
  return (
    suffix.length === 2 &&
    (suffix[0] === "co" || suffix[0] === "com") &&
    COUNTRY_TLD_REGEX.test(suffix[1] ?? "")
  );
}

export function isSignupVerificationDeferred(email: string): boolean {
  return isDeferredMicrosoftDomain(email, deferredDomains);
}
