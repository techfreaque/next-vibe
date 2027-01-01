import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";
import { SmtpRepository } from "../repository";
import type { ClaimedMail, WaitingAttempt } from "./repository";

/** One attempt through the normal send path, with its copy for the Sent folder. */
export async function submitWaiting(
  claimed: ClaimedMail,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<WaitingAttempt> {
  const { sent, ...attempt } = await SmtpRepository.submitWaitingMail(
    claimed,
    user,
    scopedTranslation.scopedT(defaultLocale).t,
    logger,
  );
  if (sent?.sentCopy) {
    // Loaded lazily: the mailbox sends through this folder itself.
    const { SystemMailboxRepository } =
      await import("@/messenger/system-mailbox/repository");
    const { scopedTranslation: mailboxTranslation } =
      await import("@/messenger/system-mailbox/i18n");
    await SystemMailboxRepository.filePlatformCopy(
      { accountId: sent.accountId, raw: sent.sentCopy },
      logger,
      mailboxTranslation.scopedT(defaultLocale).t,
    );
  }
  return attempt;
}
