import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { Methods } from "next-vibe/core/definition/enums";
import type { UiActionResult } from "next-vibe/core/definition/ui-action-result";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail, type ResponseType, success } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  actionEvaluation,
  actionReceipt,
  actionScope,
  matchesActionQuote,
  signActionQuote,
} from "next-vibe/unified-ui/templates/action/quote";

import { creditGrantAudit, creditTransactions } from "../db";
import type { CreditGrantReasonValue } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  grantAction,
  grantRecords,
  reviewedGrantAmount,
} from "./action";
import type definitions from "./definition";
import type { AdminAddCreditsPostRequestOutput, AdminAddCreditsPostResponseOutput, GrantRecipientGetResponseOutput } from "./definition";
import type { CreditGrantActor } from "./grant-actor";
import { AdminAddCreditsRepository } from "./repository";

type VerifyGrantInput = typeof definitions.GET.types.RequestOutput;

function bindGrant(
  actorId: string,
  targetUserId: string,
  amount: number,
  reason: CreditGrantReasonValue,
  requestRevision: string,
) {
  const scope = actionScope();
  const binding = {
    action: grantAction,
    selection: { scope, requestRevision, records: grantRecords(targetUserId) },
  };
  const quoteId = signActionQuote(actorId, binding, { amount, reason });
  const effects: UiActionResult["effects"] = [
    { account: "credits", unit: { kind: "count" }, delta: String(amount) },
  ];
  return { ...binding, quoteId, effects };
}

async function findReceipt(
  grant: ReturnType<typeof bindGrant>,
  targetUserId: string,
  actorId: string,
  disposition: UiActionResult["disposition"],
): Promise<(UiActionResult & { quoteId: string }) | undefined> {
  const [row] = await db
    .select({
      receiptId: creditGrantAudit.id,
      packId: creditGrantAudit.packId,
      transactionId: creditTransactions.id,
      balanceAfter: creditTransactions.balanceAfter,
    })
    .from(creditTransactions)
    .innerJoin(creditGrantAudit, eq(creditGrantAudit.transactionId, creditTransactions.id))
    .where(and(
      eq(creditGrantAudit.targetUserId, targetUserId),
      eq(creditGrantAudit.actorUserId, actorId),
      sql`${creditTransactions.metadata}->>'sessionId' = ${`reviewed-grant:${grant.quoteId}`}`,
    ))
    .limit(1);
  if (!row) {
    return undefined;
  }
  const customer = { recordOf: "customer", id: targetUserId };
  const { action, selection, quoteId } = grant;
  return actionReceipt({ action, selection, quoteId }, {
    receipt: { recordOf: "creditGrant", id: row.receiptId },
    disposition,
    changedRecords: [
      { ...customer, change: "updated" },
      ...(row.packId ? [{ recordOf: "creditPack", id: row.packId, change: "created" } satisfies UiActionResult["changedRecords"][number]] : []),
    ],
    references: [
      { recordOf: "creditTransaction", id: row.transactionId },
      ...(row.packId ? [{ recordOf: "creditPack", id: row.packId }] : []),
    ],
    effects: grant.effects.map((effect) => ({ ...effect, balanceAfter: String(row.balanceAfter) })),
    remainingWork: [],
    nextDestination: {
      endpoint: { method: Methods.GET, path: ["credits", "history"] },
      scope: selection.scope,
      record: customer,
    },
  });
}

export class CreditGrantReviewRepository {
  static async evaluate(
    data: VerifyGrantInput,
    actorId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<GrantRecipientGetResponseOutput>> {
    const recipient = await AdminAddCreditsRepository.getRecipient(data.targetUserId, logger, locale);
    if (!recipient.success || !data.review) {
      return recipient;
    }
    const { amount, reason, requestRevision } = data.review;
    const { quoteId, effects, ...binding } = bindGrant(actorId, recipient.data.id, amount, reason, requestRevision);
    const { t } = scopedTranslation.scopedT(locale);
    try {
      if (data.targetUserId !== recipient.data.id ||
          (data.review.quoteId && !matchesActionQuote(data.review, quoteId))) {
        return success({
          ...recipient.data,
          evaluation: actionEvaluation(binding, { status: "ineligible", reason: "invalidSelection" }),
        });
      }
      const result = await findReceipt({ ...binding, quoteId, effects }, recipient.data.id, actorId, "already-committed");
      if (result && !data.review.quoteId) {
        return success({
          ...recipient.data,
          evaluation: actionEvaluation(binding, { status: "ineligible", reason: "invalidSelection" }),
        });
      }
      return success({
        ...recipient.data,
        evaluation: actionEvaluation(
          binding,
          result ? { status: "consumed", result } : { status: "eligible", quoteId, effects },
        ),
      });
    } catch (error) {
      logger.error("Failed to evaluate credit grant", parseError(error));
      return fail({ message: t("adminAdd.recipient.loadFailed"), errorType: ErrorResponseTypes.INTERNAL_ERROR });
    }
  }

  static async execute(
    data: AdminAddCreditsPostRequestOutput,
    actor: CreditGrantActor,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AdminAddCreditsPostResponseOutput>> {
    const { review, targetUserId, amount, reason } = data;
    if (!review) {
      return AdminAddCreditsRepository.addCredits(data, actor, logger, locale);
    }
    const { t } = scopedTranslation.scopedT(locale);
    if (!actor.actorUserId || !reviewedGrantAmount.safeParse(amount).success) {
      return fail({ message: t("adminAdd.post.errors.validation.title"), errorType: ErrorResponseTypes.VALIDATION_ERROR });
    }
    const actorId = actor.actorUserId;
    const grant = bindGrant(actorId, targetUserId, amount, reason, review.requestRevision);
    if (!matchesActionQuote(review, grant.quoteId)) {
      return fail({ message: t("adminAdd.post.errors.conflict.title"), errorType: ErrorResponseTypes.CONFLICT });
    }

    try {
      const prior = await findReceipt(grant, targetUserId, actorId, "already-committed");
      if (prior) {
        return success({
          recipientId: targetUserId,
          packId: prior.references.find((record) => record.recordOf === "creditPack")?.id,
          message: t("repository.bonusCreditsAdded", { amount: new Intl.NumberFormat(locale).format(amount) }),
          actionResult: prior,
        });
      }
      const granted = await AdminAddCreditsRepository.addCredits(
        data, actor, logger, locale, undefined,
        `reviewed-grant:${grant.quoteId}`,
      );
      if (!granted.success) {
        return granted;
      }
      const actionResult = await findReceipt(
        grant,
        targetUserId,
        actorId,
        granted.data.granted ? "committed" : "already-committed",
      );
      return actionResult
        ? success({ recipientId: granted.data.recipientId, packId: granted.data.packId, message: granted.data.message, actionResult })
        : fail({ message: t("adminAdd.post.errors.server.title"), errorType: ErrorResponseTypes.INTERNAL_ERROR });
    } catch (error) {
      logger.error("Failed to resolve credit grant", parseError(error));
      return fail({ message: t("adminAdd.post.errors.server.title"), errorType: ErrorResponseTypes.INTERNAL_ERROR });
    }
  }
}
