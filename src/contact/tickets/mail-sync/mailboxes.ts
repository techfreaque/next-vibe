/**
 * The support mailboxes the ticket mail sync reads: the system mailbox
 * (THEA_MAIL_*, Thea's correspondence) and the optional human support
 * mailbox (SUPPORT_MAIL_*, answered from a mail client). Pure: env values in,
 * IMAP logins out.
 */

import { contactClientEnv } from "@/contact/env-client";
import { messengerEnv } from "@/messenger/env";
import {
  SYSTEM_MAILBOX_IMAP_PORT,
  type SystemMailboxConfig,
} from "@/messenger/system-mailbox/config";

export interface SupportMailbox {
  /** Mailbox address, lower case. */
  address: string;
  imap: SystemMailboxConfig["imap"];
}

export interface SupportMailboxEnvValues {
  SUPPORT_MAIL_ADDRESS?: string | undefined;
  SUPPORT_MAIL_HOST?: string | undefined;
  SUPPORT_MAIL_PASSWORD?: string | undefined;
}

/** Prefer explicit support credentials. Reuse an existing IMAP login only
 * when its username is the configured customer-facing support address.
 */
export function resolveSupportMailbox(
  env: SupportMailboxEnvValues,
  fallbackHost: string | undefined,
  shared = messengerEnv,
  publicAddress = contactClientEnv.NEXT_PUBLIC_SUPPORT_EMAIL_GLOBAL,
): SupportMailbox | null {
  const address = env.SUPPORT_MAIL_ADDRESS?.trim() || publicAddress;
  const username = shared.IMAP_USER?.trim();
  const matches = username?.toLowerCase() === address.toLowerCase();
  const dedicated = Boolean(
    env.SUPPORT_MAIL_PASSWORD && env.SUPPORT_MAIL_ADDRESS,
  );
  const host = dedicated
    ? env.SUPPORT_MAIL_HOST?.trim() || fallbackHost?.trim()
    : shared.IMAP_HOST?.trim();
  const password = dedicated ? env.SUPPORT_MAIL_PASSWORD : shared.IMAP_PASS;
  if (!host || !password || (!dedicated && !matches)) {
    return null;
  }
  return {
    address: address.toLowerCase(),
    imap: {
      host,
      port: dedicated ? SYSTEM_MAILBOX_IMAP_PORT : shared.IMAP_PORT,
      secure: dedicated || (shared.IMAP_SECURE ?? true),
      username: dedicated ? address : (username ?? address),
      password,
    },
  };
}

/** Both mailboxes, one entry per address. */
export function supportMailboxes(
  system: SystemMailboxConfig | null,
  support: SupportMailbox | null,
): SupportMailbox[] {
  const mailboxes: SupportMailbox[] = [];
  if (system) {
    mailboxes.push({
      address: system.address.toLowerCase(),
      imap: system.imap,
    });
  }
  if (support && !mailboxes.some((m) => m.address === support.address)) {
    mailboxes.push(support);
  }
  return mailboxes;
}
