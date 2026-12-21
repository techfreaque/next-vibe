import "server-only";

import { setTimeout as sleep } from "node:timers/promises";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isMailSinkActive } from "@/messenger/providers/email/mail-sink";
import {
  composeMessage,
  isValidRecipient,
} from "@/messenger/system-mailbox/compose";
import { scopedTranslation as mailboxTranslation } from "@/messenger/system-mailbox/i18n";
import {
  buildReplyHeaders,
  renderMailContent,
} from "@/messenger/system-mailbox/mail-content";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";

import { OutreachContactRepository } from "../contact/repository";
import { OutreachContactStatus, OutreachDirection } from "../enum";
import { scopedTranslation as outreachTranslation } from "../i18n";
import { verifyPublicEvidence } from "./evidence";
import type { PacingLimits } from "./ledger";
import {
  inspectFollowup,
  originalSentTimes,
  tryOutreachSendLock,
  withOutreachLock,
} from "./protocol";
import type { OutreachPaths } from "./state";
import { verifyAddress } from "./verification";
import type { WaveDeps } from "./wave";

export async function makeWaveDeps(
  paths: OutreachPaths,
  limits: PacingLimits,
  userId: string | undefined,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<WaveDeps | null> {
  const infrastructure = SystemMailboxRepository.deps;
  const { t: tMail } = mailboxTranslation.scopedT(locale);
  const { t: tOutreach } = outreachTranslation.scopedT(locale);
  // Adapter log metadata can contain message envelopes, SMTP payloads and DB parameters.
  const redact: EndpointLogger = {
    info: (message) => logger.info(message),
    error: (message) => logger.error(message),
    warn: (message) => logger.warn(message),
    vibe: (message) => logger.vibe(message),
    debug: (message) => logger.debug(message),
    isDebugEnabled: logger.isDebugEnabled,
  };
  if (isMailSinkActive()) {
    return null;
  }
  const mailbox = await SystemMailboxRepository.getConfig(redact, tMail);
  const config =
    mailbox.success && isValidRecipient(mailbox.data.address)
      ? mailbox.data
      : null;
  if (!config) {
    return null;
  }

  return {
    paths,
    limits,
    now: () => new Date(),
    sleep,
    sender: config.address,
    withLock: withOutreachLock,
    trySendLock: tryOutreachSendLock,
    verify: verifyAddress,
    verifyEvidence: verifyPublicEvidence,
    originalTimes: (drafts) => originalSentTimes(config.imap, drafts),
    inspect: (draft) =>
      inspectFollowup(config.imap, draft.address, draft.parent),
    prepare: async (kind, draft, references) => {
      const [shared, crmOptOut] = await Promise.all([
        infrastructure.isSharedSuppressed(draft.address),
        infrastructure.hasOutreachOptOut(draft.address),
      ]).catch(() => [null, false]);
      if (
        shared ||
        crmOptOut ||
        draft.address === config.address.toLowerCase()
      ) {
        return "blocked";
      }
      if (shared === null) {
        return "mailboxUnavailable";
      }
      const now = new Date();
      const counted = await infrastructure.countSentSince(
        config.address,
        new Date(now.getTime() - 3_600_000),
      );
      if (counted >= config.rateLimitPerHour) {
        return "hourlyCap";
      }
      const reply =
        kind === "followup"
          ? buildReplyHeaders(draft.parent, references)
          : undefined;
      if (kind === "followup" && !reply) {
        return "blocked";
      }
      const content = await renderMailContent(
        {
          body: draft.body,
          tagLinks: true,
          utmCampaign: draft.campaign,
          utmContent: draft.slug,
        },
        draft.address,
        kind === "cold" ? "outreach" : "reply",
        now,
      );
      const built = await composeMessage(
        config,
        {
          ...content,
          to: draft.address,
          subject: draft.subject,
          reply,
          correspondence: true,
        },
        now,
      );
      const unsubscribe = `List-Unsubscribe: <mailto:${config.address}?subject=unsubscribe>\r\n`;
      const mail = {
        ...built,
        raw: Buffer.concat([Buffer.from(unsubscribe), built.raw]),
      };
      return {
        id: mail.messageId,
        accept: async () => {
          try {
            await infrastructure.sendRaw(config, mail, redact);
            return true;
          } catch {
            logger.error("Outreach SMTP delivery could not be confirmed");
            return false;
          }
        },
        account: async () => {
          try {
            await infrastructure.recordSent(config, mail, userId);
          } catch {
            logger.error(
              "Outreach send was not recorded in the system mailbox",
            );
          }
        },
        finish: async () => {
          const [stored, contact] = await Promise.allSettled([
            infrastructure.appendSent(config.imap, mail.raw),
            OutreachContactRepository.upsert(
              {
                email: draft.address,
                direction: OutreachDirection.OUT,
                forceStatus: false,
                subject: draft.subject,
                ...(kind === "cold"
                  ? {
                      name: draft.slug,
                      angle: draft.angle.slice(0, 80),
                      status: OutreachContactStatus.SENT,
                    }
                  : { touchNote: `Follow-up 1 (${draft.angle})` }),
              },
              redact,
              tOutreach,
            ),
          ]);
          if (stored.status === "rejected") {
            logger.error("Outreach Sent copy could not be appended");
          }
          if (contact.status === "rejected" || !contact.value.success) {
            logger.error("Outreach CRM touch could not be recorded");
          }
          return {
            sentCopy: stored.status === "fulfilled",
            crm: contact.status === "fulfilled" && contact.value.success,
          };
        },
      };
    },
  };
}
