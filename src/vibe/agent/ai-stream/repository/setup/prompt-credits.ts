/** The finished prompt against the wallet, before the model is asked. */

import "server-only";

import { eq } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";

import { formatCreditAmount, formatCreditPrice } from "@/products/credit-money";

import { chatMessages, chatThreads } from "../../../chat/db";
import {
  purgeDeletedThreadFiles,
  recordThreadDeletion,
} from "../../../chat/storage/storage-purge/thread-deletion";
import { rememberMessageDelete } from "../../../chat/threads/[threadId]/messages/[messageId]/repository";
import { createMessagesGetEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { checkInputCost } from "../billing/input-cost-gate";
import {
  computeOutputCap,
  initialChatAdmissionCeiling,
} from "../billing/output-cost-cap";
import type { AiStreamSetupParams, StreamSetupResult } from "./setup";

/** Null: the turn is paid for. A refused one leaves no message and no new thread. */
export async function refuseUnpaidPrompt({
  params,
  data,
  isIncognito,
  modelConfig,
  modelCost,
  creditBalance,
  walletBalance,
  dailyLimit,
  hasFreeTierReservation,
  messages,
  systemPrompt,
  tools,
  effectiveCompactTrigger,
  thread,
  userMessageId,
}: Pick<
  StreamSetupResult,
  | "creditBalance"
  | "dailyLimit"
  | "effectiveCompactTrigger"
  | "isIncognito"
  | "messages"
  | "modelConfig"
  | "modelCost"
  | "systemPrompt"
  | "tools"
> & {
  params: AiStreamSetupParams;
  data: AiStreamPostRequestOutput;
  walletBalance: number;
  hasFreeTierReservation: boolean;
  thread: { threadId: string; isNew: boolean };
  userMessageId: string | null | undefined;
}): Promise<ErrorResponseType | null> {
  const { aiStreamT, locale, logger, user } = params;
  // Pre-flight: the wallet must cover the INPUT of this prompt at the most
  // expensive endpoint the router may pick. The flat check above prices a
  // fixed 16k-token turn at the cheapest listed price; a huge prompt routed
  // to a $3/M endpoint cost a 20-credit guest 251.7 credits (2026-11-16).
  const inputGate = await checkInputCost({
    model: modelConfig,
    modelCost,
    balance: creditBalance,
    messages,
    systemPrompt,
    tools,
    compactTrigger: effectiveCompactTrigger,
  });
  // Admission also requires the wallet to cover a minimal answer. Once
  // admitted, chat sends the route's allowed output budget.
  const outputCap = computeOutputCap({
    model: modelConfig,
    modelCost,
    remainingCredits: creditBalance,
    inputTokens: inputGate.inputTokens,
    initialChatRequest: true,
  });
  const requiredInputCredits = Math.min(
    inputGate.inputCredits,
    initialChatAdmissionCeiling(modelConfig),
  );
  const inputAllowed =
    inputGate.allowed || creditBalance >= requiredInputCredits;
  if (!inputAllowed || outputCap.kind === "unaffordable") {
    const gate = inputAllowed ? "minimum-output" : "prompt-input";
    const requiredCredits =
      outputCap.kind === "unaffordable"
        ? Math.max(outputCap.requiredCredits, requiredInputCredits)
        : requiredInputCredits;
    params.onCreditRefusal({
      gate,
      requiredCredits,
      spendableCredits: creditBalance,
    });
    logger.info("[Setup] Prepared prompt exceeds spendable credits", {
      gate,
      refusalDetail: {
        model: modelConfig.id,
        inputTokens: inputGate.inputTokens,
        inputCredits: inputGate.inputCredits,
        requiredCredits,
        balance: creditBalance,
        dailyAllowanceLimited: dailyLimit !== undefined,
        hadFreeTierReservation: hasFreeTierReservation,
      },
    });
    // A refused turn leaves nothing behind, like the flat check that runs
    // before any row is written: drop this request's user message and the
    // thread it created.
    if (!isIncognito) {
      if (thread.isNew) {
        // Attachments of this request may already sit in the thread's
        // namespace: queue them with the delete.
        const deletedThreadId = thread.threadId;
        await db
          .transaction(async (tx) => {
            const deleted = await tx
              .delete(chatThreads)
              .where(eq(chatThreads.id, deletedThreadId))
              .returning({ id: chatThreads.id });
            return recordThreadDeletion(
              tx,
              deleted.map((row) => row.id),
            );
          })
          .then((purgeJobId) => purgeDeletedThreadFiles(purgeJobId, logger))
          .catch((error: Error) => {
            logger.error("[Setup] Refused turn could not drop its new thread", {
              threadId: deletedThreadId,
              error: parseError(error),
            });
          });
      } else if (
        !data.toolConfirmations?.length &&
        !params.isQueuedStart &&
        userMessageId
      ) {
        const refusedMessageId = userMessageId;
        await db
          .delete(chatMessages)
          .where(eq(chatMessages.id, refusedMessageId))
          .then(() => {
            // A view that read the thread while the row existed (another tab,
            // a refetch) drops it too instead of keeping a message the
            // server no longer has.
            rememberMessageDelete(refusedMessageId, Date.now());
            createMessagesGetEmitter(logger, user, {
              threadId: thread.threadId,
              rootFolderId: data.rootFolderId,
            })("message-deleted", {
              responseData: {
                messages: [
                  {
                    id: refusedMessageId,
                    threadId: thread.threadId,
                  },
                ],
              },
            });
            return undefined;
          })
          .catch((error: Error) => {
            logger.error(
              "[AI Stream] Refused turn's user message not removed",
              {
                messageId: refusedMessageId,
                message: parseError(error).message,
              },
            );
          });
      }
    }
    return fail({
      message:
        dailyLimit?.message ??
        aiStreamT("route.errors.insufficientCredits", {
          cost: formatCreditPrice(requiredCredits, locale),
          balance: formatCreditAmount(walletBalance, locale),
        }),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      allowance: dailyLimit?.allowance && {
        ...dailyLimit.allowance,
        remaining: creditBalance,
        requestedCredits: requiredCredits,
      },
    });
  }

  return null;
}
