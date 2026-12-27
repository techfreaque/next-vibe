/**
 * Newsletter Unsubscribe SMS Templates
 * SMS notifications for newsletter unsubscription operations
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { configScopedTranslation } from "@/env/i18n";

import { CampaignType } from "../../messenger/accounts/enum";
import { scopedTranslation as sendScopedTranslation } from "../../messenger/send/i18n";
import { SmsServiceRepository } from "../../messenger/sms-service/repository";
import { smsEnv } from "../../sms/env";
import { scopedTranslation } from "../i18n";
import type { UnsubscribePostRequestOutput } from "./definition";

// Use proper imported types
type UnsubscribeRequestOutput = UnsubscribePostRequestOutput;

/**
 * SMS Service Repository Interface for Newsletter Unsubscriptions
 */
export interface NewsletterUnsubscribeSmsService {
  sendConfirmationSms(
    unsubscribeData: UnsubscribeRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ messageId: string; sent: boolean }>>;

  sendAdminNotificationSms(
    unsubscribeData: UnsubscribeRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ messageId: string; sent: boolean }>>;
}

/**
 * SMS Service Repository Implementation for Newsletter Unsubscriptions
 */
export class NewsletterUnsubscribeSmsServiceImpl implements NewsletterUnsubscribeSmsService {
  /**
   * Send confirmation SMS to user who unsubscribed from newsletter
   */
  async sendConfirmationSms(
    unsubscribeData: UnsubscribeRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ messageId: string; sent: boolean }>> {
    try {
      // Phone number field not yet implemented in user schema
      // TODO: Add phone field to user type when SMS feature is fully implemented
      const userPhone: string | undefined = undefined;

      if (!userPhone) {
        logger.debug(
          "No phone number available for unsubscribe confirmation SMS",
          {
            unsubscribeEmail: unsubscribeData.email,
            userId: user?.id,
          },
        );
        return success({
          messageId: "",
          sent: false,
        });
      }

      logger.debug("Sending unsubscribe confirmation SMS", {
        unsubscribeEmail: unsubscribeData.email,
        userPhone,
      });
      const { t } = scopedTranslation.scopedT(locale);
      const message = t("unsubscribe.sms.confirmation.message", {
        appName: configScopedTranslation.scopedT(locale).t("appName"),
      });

      const { t: sendT } = sendScopedTranslation.scopedT(locale);

      const smsResult = await SmsServiceRepository.sendSms(
        {
          to: userPhone,
          message,
          campaignType: CampaignType.NOTIFICATION,
        },
        user || { isPublic: true as const },
        logger,
        sendT,
        locale,
      );

      if (!smsResult.success) {
        const { t: t2 } = scopedTranslation.scopedT(locale);
        return fail({
          message: t2("unsubscribe.sms.errors.confirmation_failed.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      return success({
        messageId: smsResult.data.result.messageId,
        sent: true,
      });
    } catch (error) {
      const { t: t2 } = scopedTranslation.scopedT(locale);
      logger.error(
        "Error sending unsubscribe confirmation SMS",
        parseError(error),
      );
      return fail({
        message: t2("unsubscribe.sms.errors.confirmation_failed.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Send SMS notification to admin about newsletter unsubscription
   */
  async sendAdminNotificationSms(
    unsubscribeData: UnsubscribeRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ messageId: string; sent: boolean }>> {
    try {
      // Get admin phone number from environment or config
      const adminPhone = smsEnv.ADMIN_NOTIFICATION_PHONE;

      if (!adminPhone) {
        logger.debug(
          "No admin phone number configured, skipping SMS notification",
          {
            unsubscribeEmail: unsubscribeData.email,
          },
        );
        return success({
          messageId: "",
          sent: false,
        });
      }

      logger.debug(
        "Sending admin notification SMS for newsletter unsubscribe",
        {
          unsubscribeEmail: unsubscribeData.email,
          adminPhone,
        },
      );

      const { t } = scopedTranslation.scopedT(locale);

      const message = t("unsubscribe.sms.admin_notification.message", {
        email: unsubscribeData.email,
      });

      const { t: sendT2 } = sendScopedTranslation.scopedT(locale);

      const smsResult = await SmsServiceRepository.sendSms(
        {
          to: adminPhone,
          message,
          campaignType: CampaignType.NOTIFICATION,
        },
        user || { id: "system", isPublic: false as const },
        logger,
        sendT2,
        locale,
      );

      if (!smsResult.success) {
        return fail({
          message: t("unsubscribe.sms.errors.admin_notification_failed.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      return success({
        messageId: smsResult.data.result.messageId,
        sent: true,
      });
    } catch (error) {
      const { t } = scopedTranslation.scopedT(locale);
      logger.error("Error sending admin notification SMS", parseError(error));
      return fail({
        message: t("unsubscribe.sms.errors.admin_notification_failed.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/**
 * SMS Service Singleton Instance
 */
export const newsletterUnsubscribeSmsService =
  new NewsletterUnsubscribeSmsServiceImpl();

/**
 * Convenience function: Send confirmation SMS
 */
export const sendConfirmationSms = (
  unsubscribeData: UnsubscribeRequestOutput,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<{ messageId: string; sent: boolean }>> => {
  return newsletterUnsubscribeSmsService.sendConfirmationSms(
    unsubscribeData,
    user,
    locale,
    logger,
  );
};

/**
 * Convenience function: Send admin notification SMS
 */
export const sendAdminNotificationSms = (
  unsubscribeData: UnsubscribeRequestOutput,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<{ messageId: string; sent: boolean }>> => {
  return newsletterUnsubscribeSmsService.sendAdminNotificationSms(
    unsubscribeData,
    user,
    locale,
    logger,
  );
};
