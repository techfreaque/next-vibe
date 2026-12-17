import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { renderBurstAlertEmailHtml } from "@/credits/anti-farming/burst-alert-mail-html";
import { CampaignType } from "@/messenger/accounts/enum";
import type { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { scopedTranslation } from "../threads/[threadId]/report/i18n";

interface SevereReportAlert {
  reportId: string;
  rootFolderId: DefaultFolderId;
  threadId: string;
  messageId?: string;
}

export function buildSevereReportEmail(
  { reportId, rootFolderId, threadId, messageId }: SevereReportAlert,
  appUrl: string,
): Parameters<typeof EmailSendingRepository.sendEmail>[0] {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const link = new URL(
    `/${defaultLocale}/threads/${rootFolderId}/${threadId}`,
    appUrl,
  );
  if (messageId) {
    link.searchParams.set("message", messageId);
  }
  const subject = t("message.alertSubject");
  const body = [t("message.alertBody"), reportId, link.toString()].join("\n\n");
  return {
    toEmail: "thea@unbottled.ai",
    toName: "",
    locale: defaultLocale,
    campaignType: CampaignType.SYSTEM,
    skipRateLimitCheck: true,
    singleAttempt: { fromEmail: "hi@unbottled.ai" },
    subject,
    text: body,
    html: renderBurstAlertEmailHtml({ subject, body }),
  };
}

export async function dispatchSevereReportAlert(
  params: SevereReportAlert & { logger: EndpointLogger },
): Promise<void> {
  if (coreEnv.NODE_ENV !== Environment.PRODUCTION || coreEnv.IS_PREVIEW_MODE) {
    return;
  }
  const { reportId, logger } = params;
  try {
    const { EmailSendingRepository: mail } =
      await import("@/messenger/providers/email/smtp-client/email-sending/repository");
    const result = await mail.sendEmail(
      buildSevereReportEmail(params, coreEnv.NEXT_PUBLIC_APP_URL),
      logger,
      defaultLocale,
    );
    if (!result.success) {
      logger.error("Severe chat report email failed", {
        reportId,
        errorType: result.errorType,
      });
    }
  } catch (error) {
    logger.error("Severe chat report email failed", {
      reportId,
      error: parseError(error),
    });
  }
}
