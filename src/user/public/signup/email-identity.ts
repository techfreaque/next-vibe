/**
 * Email identity helpers for signup anti-farming (pure, no I/O).
 *
 * normalizeEmailForUniqueness maps aliases of one inbox to one key:
 * - lowercase + trim
 * - "+tag" stripped from the local part (all providers)
 * - gmail.com / googlemail.com: dots removed from the local part,
 *   googlemail.com mapped to gmail.com
 *
 * The SQL twin lives in email-guard.ts (normalizedEmailSql). Keep both in sync.
 */

import { DISPOSABLE_EMAIL_DOMAINS } from "./disposable-domains";
import { DISPOSABLE_MX_HOSTS } from "./disposable-mx-hosts";
import { MAJOR_MX_HOST_SUFFIXES } from "./major-mx-hosts";

export const GMAIL_DOMAINS: readonly string[] = ["gmail.com", "googlemail.com"];
export const GMAIL_CANONICAL_DOMAIN = "gmail.com";

export function normalizeEmailForUniqueness(email: string): string {
  const e = email.trim().toLowerCase();
  const at = e.indexOf("@");
  if (at < 0) {
    return e;
  }
  const domain = e.slice(at + 1);
  const local = e.slice(0, at).split("+")[0] ?? "";
  if (GMAIL_DOMAINS.includes(domain)) {
    return `${local.replaceAll(".", "")}@${GMAIL_CANONICAL_DOMAIN}`;
  }
  return `${local}@${domain}`;
}

/** Lowercased domain part of an email, or null when there is none */
export function emailDomain(email: string): string | null {
  const e = email.trim().toLowerCase();
  const at = e.indexOf("@");
  if (at < 0) {
    return null;
  }
  const domain = e.slice(at + 1).replace(/\.$/, "");
  return domain.length > 0 ? domain : null;
}

/** Listed provider suffix for a disposable domain, including its subdomains. */
export function disposableEmailDomain(domain: string): string | null {
  const labels = domain.toLowerCase().replace(/\.$/, "").split(".");
  for (let i = 0; i < labels.length - 1; i++) {
    const suffix = labels.slice(i).join(".");
    if (DISPOSABLE_EMAIL_DOMAINS.has(suffix)) {
      return suffix;
    }
  }
  return null;
}

export function isDisposableEmailDomain(domain: string): boolean {
  return disposableEmailDomain(domain) !== null;
}

export function isDisposableEmail(email: string): boolean {
  const domain = emailDomain(email);
  return domain ? isDisposableEmailDomain(domain) : false;
}

function hostMatches(host: string, list: ReadonlySet<string>): boolean {
  const labels = host.toLowerCase().trim().replace(/\.$/, "").split(".");
  for (let i = 0; i < labels.length - 1; i++) {
    if (list.has(labels.slice(i).join("."))) {
      return true;
    }
  }
  return false;
}

/** True when the MX host equals, or is a subdomain of, a known temp-mail MX host */
export function isDisposableMxHost(host: string): boolean {
  return hostMatches(host, DISPOSABLE_MX_HOSTS);
}

/** True when the MX host belongs to a provider that serves many unrelated
 * customers from one IP (mailbox providers, hosters, mail gateways) */
export function isMajorMxHost(host: string): boolean {
  return hostMatches(host, MAJOR_MX_HOST_SUFFIXES);
}
