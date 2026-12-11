/**
 * The support mailboxes the ticket mail sync reads: the system mailbox
 * (THEA_MAIL_*, Thea's correspondence) and the optional human support
 * mailbox (SUPPORT_MAIL_*, answered from a mail client). Pure: env values in,
 * IMAP logins out.
 */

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

/** The human support mailbox, or null when address or password is missing. */
export function resolveSupportMailbox(
  env: SupportMailboxEnvValues,
  fallbackHost: string | undefined,
): SupportMailbox | null {
  const address = env.SUPPORT_MAIL_ADDRESS?.trim();
  const password = env.SUPPORT_MAIL_PASSWORD?.trim();
  const host = env.SUPPORT_MAIL_HOST?.trim() || fallbackHost?.trim();
  if (!address || !password || !host) {
    return null;
  }
  return {
    address: address.toLowerCase(),
    imap: {
      host,
      port: SYSTEM_MAILBOX_IMAP_PORT,
      secure: true,
      username: address,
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
