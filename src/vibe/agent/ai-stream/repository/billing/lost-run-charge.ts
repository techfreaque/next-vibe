/**
 * Charges the finished model steps of a run whose server is gone, from the
 * receipts on its rows. The step that was cut stays free. The charge carries
 * the run's own id, so it is booked once even if the server had already
 * booked it or comes back to do so.
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages } from "../../../chat/db";
import { isOwnerMetered } from "../../../usage-meter/policy";
import type { ChatModelId } from "../../models";
import { listedUpstreamCost } from "../messages/db-writer/credits";
import { bookModelCharge } from "../relay/billing";
import type { AnswerRun } from "../run-state/turn-record";

export interface FinishedStepRow {
  id: string;
  createdAt: Date;
  answerRun: AnswerRun | null;
  stepCreditCost: number | null;
  creditCost: number | null;
}

/** Returns what the finished steps cost, and the rows that now show it. */
export async function settleLostSteps(params: {
  rows: readonly FinishedStepRow[];
  model: ChatModelId;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<{
  credits: number;
  charged: { messageId: string; creditCost: number }[];
}> {
  const { rows, model, user, locale, logger } = params;
  const byRun = Map.groupBy(
    rows.filter((row) => row.answerRun && row.stepCreditCost !== null),
    (row) => row.answerRun?.runId ?? "",
  );
  const charged: { messageId: string; creditCost: number }[] = [];
  let total = 0;
  for (const [runId, steps] of byRun) {
    const credits = steps.reduce(
      (sum, step) => sum + (step.stepCreditCost ?? 0),
      0,
    );
    total += credits;
    const last = steps[steps.length - 1];
    if (
      credits <= 0 ||
      steps.some((step) => step.creditCost !== null) ||
      isOwnerMetered(user, "local")
    ) {
      continue;
    }
    const apiProvider = last.answerRun?.apiProvider;
    const result = await bookModelCharge({
      user,
      credits,
      model,
      upstreamCost: listedUpstreamCost(credits, apiProvider),
      apiProvider,
      executionLoad: "local",
      assistantMessageId: last.id,
      id: runId,
      attemptedSince: steps[0].createdAt,
      logger,
      locale,
    });
    if (!result.success) {
      logger.error("[StaleRuns] Could not charge the steps of a lost run", {
        runId,
        credits,
        errorType: result.errorType.errorKey,
      });
      continue;
    }
    const creditCost = result.data.charged;
    await db
      .update(chatMessages)
      .set({
        metadata: sql`${chatMessages.metadata} || ${JSON.stringify({ creditCost })}::jsonb`,
      })
      .where(eq(chatMessages.id, last.id));
    charged.push({ messageId: last.id, creditCost });
  }
  return { credits: total, charged };
}
