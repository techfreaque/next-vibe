import "server-only";

import { createHash } from "node:crypto";

import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";

import { messengerEnv } from "./env";
import { scopedTranslation, type SystemMailboxT } from "./system-mailbox/i18n";

const SHA256_HEX = /^[0-9a-f]{64}$/;

/**
 * Never-contact list: addresses that no platform or ops send path may mail.
 * Lives in env only (MAIL_NEVER_CONTACT), never in committed files. Entries are
 * plain addresses or sha256 hex digests of the lowercased address.
 */
function entries(): Set<string> {
  return new Set(
    (messengerEnv.MAIL_NEVER_CONTACT ?? "")
      .split(/[\s,;]+/)
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0),
  );
}

/** Extracts the bare address from "Name <a@b.c>" or "a@b.c". */
function bareAddress(value: string): string {
  const angled = /<([^>]+)>/.exec(value);
  return (angled?.[1] ?? value).trim().toLowerCase();
}

export function isNeverContactAddress(
  address: string | null | undefined,
  list: Set<string> = entries(),
): boolean {
  if (!address || list.size === 0) {
    return false;
  }
  const bare = bareAddress(address);
  if (list.has(bare)) {
    return true;
  }
  const digest = createHash("sha256").update(bare, "utf8").digest("hex");
  return [...list].some((entry) => SHA256_HEX.test(entry) && entry === digest);
}

/** True when any of the recipient fields (to, cc) is on the list. */
export function hasNeverContactRecipient(
  ...addresses: Array<string | null | undefined>
): boolean {
  const list = entries();
  return addresses.some((address) =>
    address?.split(",").some((single) => isNeverContactAddress(single, list)),
  );
}

export function neverContactMessage(
  locale: CountryLanguage = defaultLocale,
): ReturnType<SystemMailboxT> {
  return scopedTranslation.scopedT(locale).t("errors.neverContactRecipient");
}
