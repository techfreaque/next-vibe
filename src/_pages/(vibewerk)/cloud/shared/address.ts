/** Names below our domain and the domains we store for customers. */

import { site } from "../../site";
import { CloudNameState, type CloudNameStateValue } from "../enum";

const NAME = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** Ours, or names a customer's address must not pretend to be. */
const RESERVED: ReadonlySet<string> = new Set([
  "about",
  "account",
  "accounts",
  "admin",
  "administrator",
  "api",
  "app",
  "apps",
  "assets",
  "auth",
  "autoconfig",
  "autodiscover",
  "backup",
  "billing",
  "blog",
  "cdn",
  "cloud",
  "dashboard",
  "demo",
  "dev",
  "dns",
  "docs",
  "email",
  "files",
  "ftp",
  "git",
  "help",
  "hilfe",
  "host",
  "hostmaster",
  "imap",
  "info",
  "internal",
  "invoice",
  "konto",
  "kunde",
  "login",
  "mail",
  "monitor",
  "next-vibe",
  "ns1",
  "ns2",
  "payment",
  "pop",
  "postmaster",
  "preview",
  "rechnung",
  "root",
  "secure",
  "security",
  "server",
  "shop",
  "smtp",
  "ssh",
  "staging",
  "static",
  "status",
  "support",
  "test",
  "unbottled",
  "vibewerk",
  "vpn",
  "web",
  "webmail",
  "webmaster",
  "www",
]);

export function normalizeInstanceName(value: string): string {
  return value.trim().toLowerCase();
}

/** `null`: the form is fine, only the orders can say whether it is free. */
export function checkInstanceName(
  name: string,
): Exclude<typeof CloudNameStateValue, typeof CloudNameState.FREE> | null {
  if (!NAME.test(name) || name.includes("--")) {
    return CloudNameState.INVALID;
  }
  return RESERVED.has(name) ? CloudNameState.TAKEN : null;
}

export function instanceAddress(name: string): string {
  return `${name}.${site.domain}`;
}

/**
 * The host of an instance as we store it, or null when it is none. Only a
 * plain host name passes: no scheme but https, no user, port, path or IP
 * address, and never our own site, which would send people in a circle.
 */
export function normalizeInstanceDomain(value: string): string | null {
  const typed = value
    .trim()
    .toLowerCase()
    .replace(/^https:\/\//, "");
  const url = URL.parse(`https://${typed}`);
  if (!url || (typed !== url.host && !/[^\u0000-\u007F]/.test(typed))) {
    return null;
  }
  const { hostname } = url;
  const labels = hostname.split(".");
  if (
    url.href !== `https://${hostname}/` ||
    hostname.length > 253 ||
    labels.length < 2 ||
    !labels.every((label) => LABEL.test(label)) ||
    /^[0-9]+$/.test(labels.at(-1) ?? "") ||
    hostname === site.domain ||
    hostname === `www.${site.domain}`
  ) {
    return null;
  }
  return hostname;
}

/** Where people are sent. Built from the stored host only. */
export function instanceUrl(domain: string): string {
  return `https://${domain}/`;
}
