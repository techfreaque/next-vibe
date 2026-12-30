import "server-only";

import { and, eq, exists, inArray, type SQL, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { contactPartners } from "@/contacts/db";

import { messengerAccounts } from "../../accounts/db";
import { MessageChannel } from "../../accounts/enum";
import { emails } from "../../messages/db";
import type { InboxListT } from "../list/i18n";
import type { LinkCustomerInput, LinkCustomerOutput } from "./definition";

export function availableMailCustomer(userId: string): SQL {
  return exists(
    db
      .select({ id: companyMembers.id })
      .from(companyMembers)
      .innerJoin(companies, eq(companies.id, companyMembers.companyId))
      .where(
        and(
          eq(companyMembers.companyId, contactPartners.companyId),
          eq(companyMembers.userId, userId),
          activeCompanyOperationsMembership(),
          eq(companies.isActive, true),
        ),
      ),
  );
}

export async function linkCustomer(
  data: LinkCustomerInput,
  userId: string,
  logger: EndpointLogger,
  t: InboxListT,
): Promise<ResponseType<LinkCustomerOutput>> {
  try {
    const [customer] = data.customerId
      ? await db
          .select({ id: contactPartners.id, name: contactPartners.name })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.id, data.customerId),
              eq(contactPartners.isCustomer, true),
              eq(contactPartners.isActive, true),
              availableMailCustomer(userId),
            ),
          )
      : [];
    if (data.customerId && !customer) {
      return fail({
        message: t("errors.notFound.customer"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const [updated] = await db
      .update(emails)
      .set({
        metadata: customer
          ? sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) || jsonb_build_object('inboxCustomerId', ${customer.id}::text))::json`
          : sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) - 'inboxCustomerId')::json`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(emails.id, data.messageId),
          eq(emails.channel, MessageChannel.EMAIL),
          inArray(
            emails.accountId,
            db
              .select({ id: messengerAccounts.id })
              .from(messengerAccounts)
              .where(eq(messengerAccounts.isSystem, false)),
          ),
          sql`${emails.uid} is not null and ${emails.isDeleted} is not true`,
          customer
            ? exists(
                db
                  .select({ id: contactPartners.id })
                  .from(contactPartners)
                  .where(
                    and(
                      eq(contactPartners.id, customer.id),
                      eq(contactPartners.isActive, true),
                      eq(contactPartners.isCustomer, true),
                      availableMailCustomer(userId),
                    ),
                  ),
              )
            : undefined,
          sql`(${emails.metadata}->>'inboxCustomerId' is null or ${emails.metadata}->>'inboxCustomerId' in (
              ${db
                .select({ id: sql`${contactPartners.id}::text` })
                .from(contactPartners)
                .where(availableMailCustomer(userId))}
            ))`,
        ),
      )
      .returning({ id: emails.id });
    if (!updated) {
      return fail({
        message: t("errors.notFound.message"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    return success({ customer: customer ?? null });
  } catch (error) {
    logger.error("messenger.inbox.linkCustomer", parseError(error));
    return fail({
      message: t("errors.server.linkCustomer"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
