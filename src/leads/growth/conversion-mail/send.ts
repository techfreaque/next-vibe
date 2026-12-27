/**
 * Send the ops conversion mail (subscription, credit pack) to every ops
 * inbox (./recipients.ts). Never fails the caller: errors are logged.
 * Sent as SYSTEM mail (prod sender hi@). Signups use the route email
 * pipeline instead (./email.tsx).
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { CampaignType } from "@/messenger/accounts/enum";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";

import { type ConversionMailInput, loadConversionContext } from "./context";
import {
  composeConversionSubject,
  ConversionAdminMail,
} from "./conversion.email";
import { scopedTranslation } from "./i18n";
import {
  canReceiveCardholderAttempts,
  conversionMailRecipients,
} from "./recipients";

export async function sendConversionAdminMail(
  input: ConversionMailInput,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const locale = getInternalMailLocale();
    const recipients = conversionMailRecipients();
    const props = await loadConversionContext(
      input,
      logger,
      locale,
      recipients.some(canReceiveCardholderAttempts),
    );
    if (!props) {
      logger.warn("Conversion mail skipped: user not found", {
        userId: input.userId,
        kind: input.kind,
      });
      return;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const subject = composeConversionSubject(props, t, locale);
    const { EmailSendingRepository } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    for (const to of recipients) {
      const result = await EmailSendingRepository.sendEmail(
        {
          jsx: ConversionAdminMail({
            props,
            t,
            locale,
            recipientEmail: to,
            tracking: createTrackingContext(locale),
          }),
          subject,
          toEmail: to,
          toName: to,
          locale,
          campaignType: CampaignType.SYSTEM,
          skipRateLimitCheck: true,
        },
        logger,
        locale,
      );
      if (!result.success) {
        logger.error("Conversion mail failed", {
          to,
          kind: input.kind,
          userId: input.userId,
          error: result.message,
        });
      }
    }
  } catch (error) {
    logger.error("Conversion mail failed", {
      error: parseError(error),
      kind: input.kind,
      userId: input.userId,
    });
  }
}
