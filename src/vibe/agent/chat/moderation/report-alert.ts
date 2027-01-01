import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { EndpointLogger } from "next-vibe/logger/types";

import { renderBurstAlertEmailHtml } from "@/credits/anti-farming/burst-alert-mail-html";
import { CampaignType } from "@/messenger/accounts/enum";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import type { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { scopedTranslation } from "../threads/[threadId]/report/i18n";
import { scopedTranslation as moderationTranslation } from "./i18n";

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
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const query = messageId ? `?message=${encodeURIComponent(messageId)}` : "";
  const link = publicLink(`/threads/${rootFolderId}/${threadId}${query}`, {
    origin: appUrl,
    reader: locale,
  });
  const subject = t("message.alertSubject");
  const action = t("message.alertBody");
  const body = reportId;
  const href = adminToolUrl(appUrl, locale, "chat-moderation");
  const label = moderationTranslation.scopedT(locale).t("get.titleShort");
  const buttons = [
    { label, href },
    { label: t("message.report"), href: link },
  ];
  return {
    templateId: "severe-chat-report",
    toEmail: "thea@unbottled.ai",
    toName: "",
    locale,
    campaignType: CampaignType.SYSTEM,
    singleAttempt: { fromEmail: "hi@unbottled.ai" },
    subject,
    text: [action, body, href, link].join("\n\n"),
    html: renderBurstAlertEmailHtml({ subject, body, locale, action, buttons }),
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
    const message = buildSevereReportEmail(params, coreEnv.NEXT_PUBLIC_APP_URL);
    const result = await mail.sendEmail(message, logger, message.locale);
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
