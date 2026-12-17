import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { z } from "zod";

import type { ChatMessage } from "../../../db";
import { ChatMessageRole } from "../../../enum";
import { isBalanceCutStreamError } from "./widget/balance-cut";

const paymentRequired = ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
const serializedCreditRefusal = z.object({
  errorType: z.object({ errorCode: z.literal(paymentRequired) }),
});

export function creditRefusalIsPrivate(root: DefaultFolderId): boolean {
  return root === DefaultFolderId.PUBLIC || root === DefaultFolderId.SHARED;
}

export function creditRefusalAuthor(user: JwtPayloadType): string {
  return user.isPublic ? user.leadId : user.id;
}

export function canSeeCreditRefusal(
  rootFolderId: DefaultFolderId,
  user: JwtPayloadType,
  authorId: string | null,
): boolean {
  return (
    !creditRefusalIsPrivate(rootFolderId) ||
    Boolean(authorId && authorId === creditRefusalAuthor(user))
  );
}

export function isCreditRefusalMessage(
  message: Pick<
    ChatMessage,
    "role" | "metadata" | "errorType" | "errorCode" | "content"
  >,
): boolean {
  if (message.role !== ChatMessageRole.ERROR) {
    return false;
  }
  if (
    message.errorType === String(paymentRequired) ||
    isBalanceCutStreamError(message)
  ) {
    return true;
  }
  if (!message.content?.startsWith("{")) {
    return false;
  }
  try {
    return serializedCreditRefusal.safeParse(JSON.parse(message.content))
      .success;
  } catch {
    return false;
  }
}

export function redactCreditRefusal(
  message: ChatMessage,
  rootFolderId: DefaultFolderId,
  user: JwtPayloadType,
): ChatMessage {
  if (
    canSeeCreditRefusal(rootFolderId, user, message.authorId) ||
    !isCreditRefusalMessage(message)
  ) {
    return message;
  }
  // Preserve the branch link while withholding the financial details.
  return {
    ...message,
    authorId: null,
    authorName: null,
    content: null,
    errorCode: String(paymentRequired),
    errorType: null,
    errorMessage: null,
    metadata: null,
  };
}
