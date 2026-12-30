import "server-only";

import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { configScopedTranslation } from "@/env/i18n";
import { sinkMail } from "@/messenger/providers/email/mail-sink";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { readNewsletterScope } from "../scope";
import type { NewsletterTestInput, NewsletterTestOutput } from "./definition";
import { prepareNewsletterEdition } from "./edition";
import { scopedTranslation } from "./i18n";

export class NewsletterWriteRepository {
  static async write(
    data: NewsletterTestInput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<NewsletterTestOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const scope = await readNewsletterScope(
      data.platformNewsletter ? undefined : data.companyId,
      user,
      locale,
      logger,
      t("failed"),
    );
    if (!scope.success) {
      return scope;
    }
    const local = coreEnv.NODE_ENV !== Environment.PRODUCTION;
    if (scope.data && (!local || data.confirmation)) {
      return fail({
        message: t("companySendUnavailable"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (!data.confirmation) {
      const sender = scope.data
        ? { name: scope.data.name, address: scope.data.email }
        : {
            name: configScopedTranslation.scopedT(locale).t("appName"),
            address: PLATFORM_SENDER,
          };
      if (!sender.address) {
        return fail({
          message: t("senderMissing"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return this.sendTest(data, user, locale, logger, {
        ...sender,
        address: sender.address,
      });
    }
    if (local) {
      return fail({
        message: scopedTranslation.scopedT(locale).t("sendUnavailable"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return prepareNewsletterEdition(data, data.confirmation, locale, logger);
  }

  private static async sendTest(
    data: NewsletterTestInput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    sender: { name: string; address: string },
  ): Promise<ResponseType<NewsletterTestOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [account] = await db
        .select({ email: users.email, verified: users.emailVerified })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      if (!account?.email || !account.verified) {
        return fail({
          message: t("missingAddress"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const subject = t("testSubject", { subject: data.subject });
      const captured = coreEnv.NODE_ENV !== Environment.PRODUCTION;
      if (captured) {
        // A test on a development instance must stay local even when other mail can leave it.
        await sinkMail(
          {
            from: sender,
            to: account.email,
            subject,
            text: data.body,
          },
          logger,
        );
      } else {
        const delivery = await sendViaPlatformMailer(
          {
            to: account.email,
            subject,
            text: data.body,
            skipRateLimitCheck: false,
          },
          logger,
          locale,
        );
        if (!delivery.ok) {
          logger.error("newsletter.test.delivery.failed", {
            detail: delivery.detail,
          });
          return fail({
            message: t("failed"),
            errorType: ErrorResponseTypes.EMAIL_ERROR,
          });
        }
      }

      return success({
        sentSubject: data.subject,
        recipient: account.email,
        captured,
      });
    } catch (error) {
      logger.error("newsletter.test.failed", parseError(error));
      return fail({
        message: t("failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
