import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { memberColumns } from "@/companies/[companyId]/members/[memberId]/shared/read";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { NotificationType } from "@/notifications/enum";
import { NotificationsRepository } from "@/notifications/repository";

export interface PaymentRunApprovers {
  /** Owners and admins who did not prepare the run. */
  others: { userId: string; name: string }[];
  /** The owner prepared the run and nobody else could check it. */
  makerIsSoleApprover: boolean;
}

/** Who may approve a payment run of this company that `makerId` prepared. */
export async function loadPaymentRunApprovers(
  reader: Pick<typeof db, "select">,
  companyId: string,
  makerId: string,
): Promise<PaymentRunApprovers> {
  const rows = await reader
    .select({
      userId: companyMembers.userId,
      role: companyMembers.role,
      name: memberColumns.name,
      email: memberColumns.email,
    })
    .from(companyMembers)
    .innerJoin(users, eq(users.id, companyMembers.userId))
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.isActive, true),
        inArray(companyMembers.role, [
          CompanyMemberRole.OWNER,
          CompanyMemberRole.ADMIN,
        ]),
        eq(users.isActive, true),
        eq(users.isBanned, false),
      ),
    )
    .orderBy(asc(users.email));
  const others = rows.flatMap(({ userId, name, email }) =>
    userId === makerId ? [] : [{ userId, name: name.trim() || email }],
  );
  return {
    others,
    makerIsSoleApprover:
      others.length === 0 &&
      rows.some(
        ({ userId, role }) =>
          userId === makerId && role === CompanyMemberRole.OWNER,
      ),
  };
}

/** The run as the approvers open it. */
const runLink = (batchId: string): string =>
  `/tools/payment-batch-get?batchId=${batchId}`;

/** The run is approved, rejected or cancelled: nobody is waited for. */
export function settlePaymentRunNotices(
  batchId: string,
  logger: EndpointLogger,
): Promise<void> {
  return NotificationsRepository.settle(runLink(batchId), logger);
}

/** Tells the approvers in the app; returns the names of those it reached. */
export async function notifyPaymentRunApprovers(
  run: { id: string; companyId: string; batchNumber: string },
  approvers: PaymentRunApprovers["others"],
  /** One notification per person and occasion. */
  occasion: string,
  logger: EndpointLogger,
): Promise<string[]> {
  const reached: string[] = [];
  for (const { userId, name } of approvers) {
    const created = await NotificationsRepository.notify(
      {
        userId,
        type: NotificationType.PAYMENT_RUN_APPROVAL,
        params: { name: run.batchNumber },
        link: runLink(run.id),
        dedupeKey: `payment-run:${run.id}:${occasion}`,
        metadata: { batchId: run.id, companyId: run.companyId },
      },
      logger,
    );
    if (created) {
      reached.push(name);
    }
  }
  return reached;
}

/** Tells the person who prepared a run that it came back, and why. */
export async function notifyPaymentRunReturned(
  run: {
    id: string;
    companyId: string;
    batchNumber: string;
    preparedByUserId: string;
    revision: number;
    approvalNote: string | null;
  },
  logger: EndpointLogger,
): Promise<void> {
  await NotificationsRepository.notify(
    {
      userId: run.preparedByUserId,
      type: NotificationType.PAYMENT_RUN_RETURNED,
      params: { name: run.batchNumber, note: run.approvalNote ?? "" },
      link: runLink(run.id),
      dedupeKey: `payment-run:${run.id}:returned:${run.revision}`,
      metadata: { batchId: run.id, companyId: run.companyId },
    },
    logger,
  );
}

/** Tells the approvers about a run. The run stands even if that fails. */
export async function announcePaymentRun(
  run: Parameters<typeof notifyPaymentRunApprovers>[0],
  makerId: string,
  /** Every version somebody has to look at is its own occasion. */
  revision: number,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const { others } = await loadPaymentRunApprovers(
      db,
      run.companyId,
      makerId,
    );
    await notifyPaymentRunApprovers(
      run,
      others,
      `prepared:${revision}`,
      logger,
    );
  } catch (error) {
    logger.error("Failed to announce the payment run", parseError(error), {
      batchId: run.id,
    });
  }
}
