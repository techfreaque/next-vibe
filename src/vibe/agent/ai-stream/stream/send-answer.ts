import "server-only";

import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { RequestReceiptStore } from "next-vibe/realtime/server/request-receipts";
import {
  readSendAnswer,
  recordSendAnswer,
} from "next-vibe/realtime/server/request-receipts";

import { hasAnswerAsAiSendKey, storesUserMessage } from "./constants";

/**
 * A chat send refused with a 4xx (out of credits, consent, validation) whose
 * answer the browser lost on the wire (prod MC8EMYt1tqiS9GYk 12-19: 402 sent
 * after 7.1 s, the phone on 3G never received it, the user saw "connection
 * dropped"). The refusal is kept under the sender and the send's client
 * message id in the request receipt store; the chat's lost-send check (the
 * message GET with admissionCheck) answers with it, so the chat shows the
 * real refusal through its normal error path.
 */

function ownerKey(user: JwtPayloadType): string {
  return user.isPublic ? `lead:${user.leadId}` : `user:${user.id}`;
}

export async function rememberSendRefusal<T>(
  user: JwtPayloadType,
  data: {
    operation: string;
    threadId?: string | null;
    userMessageId?: string | null;
  },
  result: ResponseType<T>,
  store?: RequestReceiptStore,
): Promise<void> {
  if (
    result.success ||
    !(storesUserMessage(data.operation) || hasAnswerAsAiSendKey(data)) ||
    !data.userMessageId ||
    result.errorType.errorCode < 400 ||
    result.errorType.errorCode >= 500
  ) {
    return;
  }
  // Only the wire envelope: internal fields (cause, expected) stay here.
  const wire = errorResponseSchema.safeParse(result);
  if (!wire.success) {
    return;
  }
  await recordSendAnswer(
    ownerKey(user),
    data.userMessageId,
    JSON.stringify(wire.data),
    store,
  );
}

/**
 * The refusal this sender's send got, or null when none was kept. The send
 * itself already reported it: here it answers a question, so it is an expected
 * outcome of the read and no second refused payment in the log (prod
 * rCaYDImY1xTDKbE8: a 402 on reading a message).
 */
export async function recallSendRefusal(
  user: JwtPayloadType,
  userMessageId: string,
  store?: RequestReceiptStore,
): Promise<ErrorResponseType | null> {
  const raw = await readSendAnswer(ownerKey(user), userMessageId, store);
  if (raw === null) {
    return null;
  }
  try {
    const parsed = errorResponseSchema.safeParse(JSON.parse(raw));
    return parsed.success ? { ...parsed.data, expected: true } : null;
  } catch {
    return null;
  }
}
