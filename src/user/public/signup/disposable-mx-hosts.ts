/**
 * MX hosts of temp-mail services that rotate through fresh domains faster
 * than any domain list can follow. A signup domain whose MX host equals one
 * of these, or is a subdomain of one, is treated as disposable.
 * Matching: isDisposableMxHost (email-identity.ts). Lookup: disposable-mx.ts.
 * Add hosts only when every domain behind them is a throwaway inbox.
 */

export const DISPOSABLE_MX_HOSTS: ReadonlySet<string> = new Set([
  "mx.smtp.is",
  "email.chatgpt.org.uk",
  "generator.email",
  "emailfake.com",
  "smtp.yopmail.com",
  "tinyhost.shop",
  "email.gravityengine.cc",
  "vietxf.com",
  "mailinator.com",
  // 10 Minute Mail (prd-smtp.10minutemail.com): the service's own inbound MX.
  "10minutemail.com",
  // 2026-12-11: the service site describes itself as a temporary email
  // service ("temporary email, temp mail, disposable email").
  "emailqu.com",
  // 2026-12-31: the site offers a "renewable disposable email" with an expiry.
  "emailput.com",
  // 2026-12-11: the host name says it, the site reads "Temp, service paused".
  "mailboxtemp.com",
  // 2026-12-11: both registered on the same day, MX of 18 unrelated aged
  // dropped .com domains that host no website and publish an SPF record
  // allowing only a private (ULA) IPv6 range.
  "wallywatts.com",
  "wabblywabble.com",
  // 2026-12-31: a temporary mail service. MX of 17 unrelated domains, each
  // with the service's own verification TXT record and all of them on the
  // public lists of throwaway domains.
  "duckmail.sbs",
]);

/**
 * IPs of temp-mail MX servers that hide behind a per-domain host name
 * (mail.<domain>), so DISPOSABLE_MX_HOSTS cannot catch them. A signup domain
 * whose MX host resolves to one of these is treated as disposable.
 * Same rule as above: add an IP only after verifying that every domain
 * whose MX points at it is a throwaway inbox. Write the evidence next to it.
 */
export const DISPOSABLE_MX_IPS: ReadonlySet<string> = new Set([
  // 2026-12-08/11: mail.<domain> of 10 unrelated aged dropped .com domains,
  // all re-registered in September 2026, none with a website or A record,
  // each publishing the placeholder SPF "v=spf1 ip4:1.1.1.1 -all". One
  // Haraka SMTP server answers for all of them. Signups arrived from a
  // different residential proxy IP each, so IP pooling could not link them.
  "167.172.12.100",
]);
