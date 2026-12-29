/**
 * The deal behind a quote: its customer contact, the link to the quote and
 * the steps the deal takes with it. A sent quote moves the deal to "Proposal
 * sent", an accepted one wins it, so nobody keeps the pipeline by hand.
 */

import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";
import { PartnerKind } from "@/contacts/enum";
import { PartnerCreateRepository } from "@/contacts/partner/create/repository";

import { crmOpportunities, type CrmOpportunity, crmStages } from "../../db";
import { OpportunityStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { CrmTransaction } from "../../shared/access";
import { companyPartnerExists, lockOpportunity, moveValues } from "./records";

/** Why a deal cannot get a quote, or nothing. */
function quoteRefusal(
  opportunity: CrmOpportunity,
): "errors.quoteExists" | "errors.notOpen" | undefined {
  if (opportunity.estimateId) {
    return "errors.quoteExists";
  }
  return opportunity.status === OpportunityStatus.LOST
    ? "errors.notOpen"
    : undefined;
}

/**
 * The contact a deal's quote goes to. A deal that only carries a name and an
 * address gets its contact now. The caller has checked document rights in the
 * deal's company, so a refused call writes nothing.
 */
export async function ensureDealCustomer(
  companyId: string,
  opportunityId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<{ partnerId: string; created: boolean }>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [opportunity] = await db
    .select()
    .from(crmOpportunities)
    .where(
      and(
        eq(crmOpportunities.id, opportunityId),
        eq(crmOpportunities.companyId, companyId),
      ),
    );
  if (!opportunity) {
    return fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const refusal = quoteRefusal(opportunity);
  if (refusal) {
    return fail({
      message: t(refusal),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (
    opportunity.partnerId &&
    (await companyPartnerExists(db, companyId, opportunity.partnerId))
  ) {
    return success({ partnerId: opportunity.partnerId, created: false });
  }
  const name =
    opportunity.companyName ?? opportunity.contactName ?? opportunity.email;
  if (!name) {
    return fail({
      message: t("errors.quoteNeedsCustomer"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  const partner = await PartnerCreateRepository.createPartner(
    userId,
    {
      companyId,
      name,
      kind: opportunity.companyName ? PartnerKind.COMPANY : PartnerKind.PERSON,
      email: opportunity.email ?? undefined,
      phone: opportunity.phone ?? undefined,
      isCustomer: true,
    },
    logger,
    locale,
  );
  if (!partner.success) {
    return partner;
  }
  // Link only if no concurrent quote linked a contact first; the loser
  // removes its own new contact and uses the winner's.
  const claimed = await db
    .update(crmOpportunities)
    .set({ partnerId: partner.data.partner.id, updatedAt: new Date() })
    .where(
      and(
        eq(crmOpportunities.id, opportunityId),
        sql`${crmOpportunities.partnerId} is not distinct from ${opportunity.partnerId}`,
      ),
    )
    .returning({ id: crmOpportunities.id });
  if (claimed.length) {
    return success({ partnerId: partner.data.partner.id, created: true });
  }
  await db
    .delete(contactPartners)
    .where(eq(contactPartners.id, partner.data.partner.id));
  const [current] = await db
    .select({ partnerId: crmOpportunities.partnerId })
    .from(crmOpportunities)
    .where(eq(crmOpportunities.id, opportunityId));
  return current?.partnerId
    ? success({ partnerId: current.partnerId, created: false })
    : fail({
        message: t("errors.quoteExists"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
}

/** Lock the deal a new quote belongs to, or say why it cannot get one. */
export async function lockDealForQuote(
  tx: CrmTransaction,
  companyId: string,
  opportunityId: string,
  locale: CountryLanguage,
): Promise<ResponseType<CrmOpportunity>> {
  const { t } = scopedTranslation.scopedT(locale);
  const opportunity = await lockOpportunity(tx, companyId, opportunityId);
  if (!opportunity) {
    return fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const refusal = quoteRefusal(opportunity);
  return refusal
    ? fail({ message: t(refusal), errorType: ErrorResponseTypes.CONFLICT })
    : success(opportunity);
}

/** Link the new quote. What the deal does not know yet comes from the quote. */
export async function linkQuoteToDeal(
  tx: CrmTransaction,
  opportunity: CrmOpportunity,
  quote: { id: string; partnerId: string | null; subtotal: number },
): Promise<void> {
  await tx
    .update(crmOpportunities)
    .set({
      estimateId: quote.id,
      partnerId: opportunity.partnerId ?? quote.partnerId,
      expectedRevenue:
        opportunity.expectedRevenue ??
        (quote.subtotal > 0 ? quote.subtotal.toFixed(2) : null),
      updatedAt: new Date(),
    })
    .where(eq(crmOpportunities.id, opportunity.id));
}

/** Win the deal: 100 % and the company's won stage when there is one. */
export async function winDeal(
  tx: CrmTransaction,
  opportunity: CrmOpportunity,
): Promise<void> {
  const [wonStage] = await tx
    .select({ id: crmStages.id })
    .from(crmStages)
    .where(
      and(
        eq(crmStages.companyId, opportunity.companyId),
        eq(crmStages.isActive, true),
        eq(crmStages.isWonStage, true),
      ),
    )
    .orderBy(asc(crmStages.sequence))
    .limit(1);
  const now = new Date();
  await tx
    .update(crmOpportunities)
    .set({
      status: OpportunityStatus.WON,
      probability: 100,
      stageId: wonStage?.id ?? opportunity.stageId,
      wonAt: now,
      lostAt: null,
      lostReason: null,
      updatedAt: now,
    })
    .where(eq(crmOpportunities.id, opportunity.id));
}

/** A sent quote moves its open deal forward, an accepted quote wins it. */
export async function moveDealWithQuote(
  tx: CrmTransaction,
  quote: { id: string; companyId: string },
  event: "sent" | "accepted",
): Promise<void> {
  const [opportunity] = await tx
    .select()
    .from(crmOpportunities)
    .where(
      and(
        eq(crmOpportunities.estimateId, quote.id),
        eq(crmOpportunities.companyId, quote.companyId),
      ),
    )
    .for("update");
  if (!opportunity || opportunity.status === OpportunityStatus.WON) {
    return;
  }
  if (event === "accepted") {
    await winDeal(tx, opportunity);
    return;
  }
  if (opportunity.status !== OpportunityStatus.OPEN) {
    return;
  }
  const stages = await tx
    .select()
    .from(crmStages)
    .where(eq(crmStages.companyId, quote.companyId));
  const from = stages.find((stage) => stage.id === opportunity.stageId);
  // A company that renamed or removed the stage keeps moving deals by hand.
  const proposal = stages.find(
    (stage) => stage.isActive && stage.nameKey === "stages.proposal",
  );
  if (proposal && (!from || from.sequence < proposal.sequence)) {
    await tx
      .update(crmOpportunities)
      .set(moveValues(opportunity, from, proposal, undefined))
      .where(eq(crmOpportunities.id, opportunity.id));
  }
}
