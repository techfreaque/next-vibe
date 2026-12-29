import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { reportInvoiceMailGaps } from "../../../document-delivery/mail-state";
import { scopedTranslation } from "../i18n";
import {
  type ReminderEmailTransport,
  runDueInvoiceReminders,
} from "../shared/engine";
import type {
  InvoiceRemindersRunRequest,
  InvoiceRemindersRunResponse,
} from "./definition";

export class InvoiceRemindersRunRepository {
  static async runDue(params: {
    userId?: string;
    userRoles?: readonly UserRoleValue[];
    platform: Platform;
    data: InvoiceRemindersRunRequest;
    logger: EndpointLogger;
    locale: CountryLanguage;
    sendEmail?: ReminderEmailTransport;
  }): Promise<ResponseType<InvoiceRemindersRunResponse>> {
    const { t } = scopedTranslation.scopedT(params.locale);

    if (params.platform !== Platform.CRON) {
      if (!params.userId) {
        return fail({
          message: t("errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }
      if (params.data.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          params.userId,
          params.data.companyId,
          CompanyMemberRole.ACCOUNTANT,
          params.logger,
          params.locale,
        );
        if (!auth.success) {
          return auth;
        }
      } else if (!params.userRoles?.includes(UserRole.ADMIN)) {
        return fail({
          message: t("errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
    }

    if (
      params.platform !== Platform.CRON &&
      !params.data.dryRun &&
      !params.data.approvedMessages?.length
    ) {
      return fail({
        message: t("errors.conflict.description"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    try {
      if (params.platform === Platform.CRON && !params.data.dryRun) {
        await reportInvoiceMailGaps(params.logger);
      }
      const summary = await runDueInvoiceReminders({
        companyId: params.data.companyId,
        asOfDate: params.data.asOfDate,
        invoiceIds: params.data.invoiceId
          ? [params.data.invoiceId]
          : params.data.invoiceIds,
        dryRun: params.data.dryRun,
        approvedMessages: params.data.approvedMessages,
        logger: params.logger,
        locale: params.locale,
        sendEmail: params.sendEmail,
      });
      return success({
        asOfDateResult: summary.asOfDate,
        preview: summary.preview,
        processedCount: summary.processedCount,
        sentCount: summary.sentCount,
        previewCount: summary.previewCount,
        stoppedCount: summary.stoppedCount,
        failedCount: summary.failedCount,
        skippedCount: summary.skippedCount,
        items: summary.items,
      });
    } catch (error) {
      params.logger.error(
        "Failed to run invoice payment reminders",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
