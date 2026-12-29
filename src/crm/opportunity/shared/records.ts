/**
 * Opportunity rows with their stage, customer, owner and next open activity,
 * shared by the list, record and action endpoints. Plus the stage move rule.
 */

import "server-only";

import { and, asc, eq, type SQL, sql } from "drizzle-orm";
import { users } from "next-vibe/identity/user/db";

import { contactPartners } from "@/contacts/db";

import {
  crmActivities,
  crmOpportunities,
  type CrmOpportunity,
  type CrmStage,
  crmStages,
} from "../../db";
import { OpportunityStatus, type OpportunityStatusValue } from "../../enum";
import type { CrmT } from "../../i18n";
import { type CrmTransaction, money, todayDay } from "../../shared/access";
import { stageDisplayName } from "../../stage/shared/stages";

export interface OpportunityRow {
  id: string;
  title: string;
  customer: string | null;
  partnerId: string | null;
  stageId: string;
  stageName: string;
  status: typeof OpportunityStatusValue;
  expectedRevenue: number | null;
  weightedRevenue: number | null;
  currency: string;
  probability: number;
  expectedCloseDate: string | null;
  ownerUserId: string | null;
  ownerName: string | null;
  nextActivityDate: string | null;
  nextActivityOverdue: boolean;
  estimateId: string | null;
}

/** Earliest due date of the opportunity's open activities. */
export const nextActivitySql = sql<string | null>`(
  select min(${crmActivities.dueDate})::text from ${crmActivities}
  where ${crmActivities.opportunityId} = ${crmOpportunities.id}
    and ${crmActivities.doneAt} is null
)`;

/** Weighted revenue: expected revenue times probability, two decimals. */
export function weighted(
  expectedRevenue: number | null,
  probability: number,
): number | null {
  return expectedRevenue === null
    ? null
    : Math.round(expectedRevenue * probability) / 100;
}

/** Load opportunity rows for one company, in pipeline order. */
export async function loadOpportunityRows(
  client: Pick<CrmTransaction, "select">,
  where: SQL | undefined,
  t: CrmT,
  page?: { limit: number; offset: number },
): Promise<OpportunityRow[]> {
  const query = client
    .select({
      opportunity: crmOpportunities,
      stage: crmStages,
      partnerName: contactPartners.name,
      ownerName: users.publicName,
      nextActivityDate: nextActivitySql,
    })
    .from(crmOpportunities)
    .innerJoin(crmStages, eq(crmStages.id, crmOpportunities.stageId))
    .leftJoin(
      contactPartners,
      and(
        eq(contactPartners.id, crmOpportunities.partnerId),
        eq(contactPartners.companyId, crmOpportunities.companyId),
      ),
    )
    .leftJoin(users, eq(users.id, crmOpportunities.ownerUserId))
    .where(where)
    .orderBy(
      asc(crmStages.sequence),
      sql`${crmOpportunities.expectedCloseDate} asc nulls last`,
      asc(crmOpportunities.createdAt),
    );
  const rows = page
    ? await query.limit(page.limit).offset(page.offset)
    : await query;
  const today = todayDay();
  return rows.map((row) => toOpportunityRow(row, t, today));
}

export function toOpportunityRow(
  row: {
    opportunity: CrmOpportunity;
    stage: CrmStage;
    partnerName: string | null;
    ownerName: string | null;
    nextActivityDate: string | null;
  },
  t: CrmT,
  today: string = todayDay(),
): OpportunityRow {
  const { opportunity } = row;
  const expectedRevenue = money(opportunity.expectedRevenue);
  return {
    id: opportunity.id,
    title: opportunity.title,
    customer:
      row.partnerName ??
      opportunity.companyName ??
      opportunity.contactName ??
      null,
    partnerId: opportunity.partnerId,
    stageId: opportunity.stageId,
    stageName: stageDisplayName(row.stage, t),
    status: opportunity.status,
    expectedRevenue,
    weightedRevenue: weighted(expectedRevenue, opportunity.probability),
    currency: opportunity.currency,
    probability: opportunity.probability,
    expectedCloseDate: opportunity.expectedCloseDate,
    ownerUserId: opportunity.ownerUserId,
    ownerName: row.ownerName,
    nextActivityDate: row.nextActivityDate,
    nextActivityOverdue:
      row.nextActivityDate !== null && row.nextActivityDate < today,
    estimateId: opportunity.estimateId,
  };
}

/** One opportunity row by id within a company. */
export async function loadOpportunityRow(
  client: Pick<CrmTransaction, "select">,
  companyId: string,
  opportunityId: string,
  t: CrmT,
): Promise<OpportunityRow | undefined> {
  const [row] = await loadOpportunityRows(
    client,
    and(
      eq(crmOpportunities.companyId, companyId),
      eq(crmOpportunities.id, opportunityId),
    ),
    t,
  );
  return row;
}

/** Lock one opportunity of the company for an update. */
export async function lockOpportunity(
  tx: CrmTransaction,
  companyId: string,
  opportunityId: string,
): Promise<CrmOpportunity | undefined> {
  const [row] = await tx
    .select()
    .from(crmOpportunities)
    .where(
      and(
        eq(crmOpportunities.id, opportunityId),
        eq(crmOpportunities.companyId, companyId),
      ),
    )
    .for("update");
  return row;
}

/** An active stage of the company, or undefined. */
export async function companyStage(
  client: Pick<CrmTransaction, "select">,
  companyId: string,
  stageId: string,
): Promise<CrmStage | undefined> {
  const [stage] = await client
    .select()
    .from(crmStages)
    .where(
      and(
        eq(crmStages.id, stageId),
        eq(crmStages.companyId, companyId),
        eq(crmStages.isActive, true),
      ),
    );
  return stage;
}

/**
 * Values for moving an opportunity into a stage. The stage probability
 * replaces the current one unless the user set it by hand (it differs from
 * the probability of the stage it sits in) or passes one now. The won stage
 * marks the opportunity won.
 */
export function moveValues(
  opportunity: CrmOpportunity,
  from: CrmStage | undefined,
  to: CrmStage,
  manualProbability: number | undefined,
  now: Date = new Date(),
): Partial<CrmOpportunity> & { stageId: string; updatedAt: Date } {
  const automatic = !from || opportunity.probability === from.probability;
  if (to.isWonStage) {
    return {
      stageId: to.id,
      status: OpportunityStatus.WON,
      probability: 100,
      wonAt: opportunity.wonAt ?? now,
      lostAt: null,
      lostReason: null,
      updatedAt: now,
    };
  }
  return {
    stageId: to.id,
    status: OpportunityStatus.OPEN,
    probability:
      manualProbability ??
      (automatic || opportunity.status === OpportunityStatus.WON
        ? to.probability
        : opportunity.probability),
    wonAt: null,
    updatedAt: now,
  };
}

/** The summary every opportunity action returns. */
export function opportunitySummary(row: OpportunityRow): {
  id: string;
  title: string;
  stageId: string;
  stageName: string;
  status: typeof OpportunityStatusValue;
  probability: number;
  expectedRevenue: number | null;
  currency: string;
  partnerId: string | null;
  estimateId: string | null;
} {
  return {
    id: row.id,
    title: row.title,
    stageId: row.stageId,
    stageName: row.stageName,
    status: row.status,
    probability: row.probability,
    expectedRevenue: row.expectedRevenue,
    currency: row.currency,
    partnerId: row.partnerId,
    estimateId: row.estimateId,
  };
}

/** Partner of the company (active), or undefined. */
export async function companyPartnerExists(
  client: Pick<CrmTransaction, "select">,
  companyId: string,
  partnerId: string,
): Promise<boolean> {
  const [partner] = await client
    .select({ id: contactPartners.id })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    );
  return Boolean(partner);
}
