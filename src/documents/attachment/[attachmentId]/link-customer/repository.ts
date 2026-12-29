import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { contactPartners } from "@/contacts/db";

import { recordAttachments } from "../../../db";
import { AttachmentRecordType } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  canDeleteAttachment,
  companyRole,
  findAttachment,
  forbidden,
  notFound,
  serverError,
} from "../../shared/access";
import { recordResolvers } from "../../shared/record-resolver";
import type { LinkCustomerRequest, LinkCustomerResponse } from "./definition";

const duplicate = z.object({
  cause: z.object({
    code: z.literal("23505"),
    constraint: z.literal("record_attachments_live_sha_uq"),
  }),
});

export async function linkAttachmentCustomer(
  userId: string,
  attachmentId: string,
  { companyId, recordId }: LinkCustomerRequest,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<LinkCustomerResponse>> {
  const { t } = scopedTranslation.scopedT(locale);
  const conflict = (): ErrorResponseType =>
    fail({
      message: t("linkCustomer.conflict"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  try {
    const attachment = await findAttachment(attachmentId);
    if (
      !attachment ||
      attachment.deletedAt ||
      attachment.companyId !== companyId
    ) {
      return notFound(locale);
    }
    const role = await companyRole(userId, companyId, logger, locale);
    if (!role) {
      return notFound(locale);
    }
    if (!canDeleteAttachment(role, userId, attachment.uploadedByUserId)) {
      return forbidden(locale);
    }
    const targetType = AttachmentRecordType.CONTACT;
    if (
      attachment.recordType !== AttachmentRecordType.COMPANY &&
      (attachment.recordType !== targetType || attachment.recordId !== recordId)
    ) {
      return conflict();
    }

    return await db.transaction(async (tx) => {
      const resolver = recordResolvers[targetType];
      await resolver.lock(tx, companyId, recordId);
      const [customer] = await tx
        .select({ label: contactPartners.name })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.id, recordId),
            eq(contactPartners.companyId, companyId),
            eq(contactPartners.isCustomer, true),
            eq(contactPartners.isActive, true),
          ),
        );

      if (!customer) {
        return fail({
          message: t("linkCustomer.customerMissing"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const [updated] = await tx
        .update(recordAttachments)
        .set({ recordType: targetType, recordId })
        .where(
          and(
            eq(recordAttachments.id, attachmentId),
            eq(recordAttachments.companyId, companyId),
            isNull(recordAttachments.deletedAt),
            eq(recordAttachments.recordType, attachment.recordType),
            eq(recordAttachments.recordId, attachment.recordId),
          ),
        )
        .returning({ filename: recordAttachments.filename });
      return updated
        ? success({ filename: updated.filename, customerName: customer.label })
        : conflict();
    });
  } catch (error) {
    if (duplicate.safeParse(error).success) {
      return conflict();
    }
    logger.error("Could not link attachment to customer", parseError(error));
    return serverError(locale);
  }
}
