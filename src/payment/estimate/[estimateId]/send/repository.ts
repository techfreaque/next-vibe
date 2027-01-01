/**
 * Estimate Send Repository
 * Transitions estimate from DRAFT to SENT status and, with an address, emails
 * the quote link (/<locale>/quote/<id>?token=…) where they accept or decline.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createElement } from "react";

import { companies } from "@/companies/db";
import { moveDealWithQuote } from "@/crm/opportunity/shared/quote";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { CampaignType } from "@/messenger/accounts/enum";
import { mailGreeting } from "@/messenger/greeting/greeting";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import { buildEstimateViewUrl } from "../../shared/token";
import type { EstimateSendResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export interface EstimateSendUrlPathParams {
  estimateId: string;
}

/** The quote email, handed to the mailer (or a test recorder). */
export interface EstimateMailPayload {
  to: string;
  toName: string;
  senderName: string;
  subject: string;
  text: string;
}

export class EstimateSendRepository {
  static async sendEstimate(
    userId: string,
    urlPathParams: EstimateSendUrlPathParams,
    emailTo: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    transmit: (payload: EstimateMailPayload) => Promise<boolean> = (payload) =>
      EstimateSendRepository.sendViaMailer(payload, locale, logger),
  ): Promise<ResponseType<EstimateSendResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [estimate] = await db
        .select()
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, urlPathParams.estimateId))
        .limit(1);

      if (!estimate) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const sent = await db.transaction(async (tx) => {
        const access = await getDocumentAccess(
          userId,
          { companyId: estimate.companyId },
          tx,
        );
        if (!access?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const now = new Date();
        const [updated] = await tx
          .update(paymentEstimates)
          .set({ status: EstimateStatus.SENT, sentAt: now, updatedAt: now })
          .where(
            and(
              eq(paymentEstimates.id, estimate.id),
              eq(paymentEstimates.companyId, estimate.companyId),
              eq(paymentEstimates.status, EstimateStatus.DRAFT),
            ),
          )
          .returning({ id: paymentEstimates.id });
        if (!updated) {
          return fail({
            message: t("post.errors.conflict.title"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        await moveDealWithQuote(tx, estimate, "sent");
        logger.debug("Estimate sent", {
          estimateId: urlPathParams.estimateId,
          userId,
        });

        return success({ sent: true });
      });
      if (!sent.success) {
        return sent;
      }

      const viewUrl = buildEstimateViewUrl(estimate.id, locale);
      let emailedTo: string | null = null;
      if (emailTo) {
        const [owner] = await db
          .select({ name: companies.name })
          .from(companies)
          .where(eq(companies.id, estimate.companyId))
          .limit(1);
        const company = owner?.name ?? "";
        const delivered = await transmit({
          to: emailTo,
          toName: estimate.customerName ?? emailTo,
          senderName: company,
          subject: t("email.subject", {
            number: estimate.estimateNumber,
            company,
          }),
          text: `${mailGreeting(locale, "formal", estimate.customerName)}\n\n${t(
            "email.text",
            { number: estimate.estimateNumber, company, url: viewUrl },
          )}`,
        }).catch(() => false);
        if (delivered) {
          emailedTo = emailTo;
        } else {
          logger.warn("Quote email not delivered; staff can share the link", {
            estimateId: estimate.id,
          });
        }
      }

      return success({
        success: true,
        // The quote is marked either way: a failed email is said, not hidden.
        message: emailTo && !emailedTo ? t("share.emailFailed") : null,
        viewUrl,
        emailedTo,
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to send estimate", { error: parsed.message });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async sendViaMailer(
    payload: EstimateMailPayload,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<boolean> {
    const html = createElement(
      "div",
      { style: { fontFamily: "sans-serif", lineHeight: "1.6" } },
      ...payload.text
        .split("\n\n")
        .map((paragraph, index) =>
          createElement("p", { key: String(index) }, paragraph),
        ),
    );
    const result = await EmailSendingRepository.sendEmail(
      {
        jsx: html,
        text: payload.text,
        subject: payload.subject,
        templateId: "estimate",
        toEmail: payload.to,
        toName: payload.toName,
        senderName: payload.senderName || undefined,
        locale,
        campaignType: CampaignType.SYSTEM,
      },
      logger,
      locale,
    );
    return result.success;
  }
}
