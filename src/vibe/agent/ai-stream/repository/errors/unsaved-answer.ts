import "server-only";

import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { AiStreamT } from "../../stream/i18n";
import type { MessageDbWriter } from "../messages/message-db-writer";
import { StreamErrorType } from "../run-state/constants";

/**
 * Tell the person when a part of the answer is missing in the stored chat.
 * They saw it arrive, and it would be gone after a reload.
 */
export async function reportUnsavedAnswer(params: {
  dbWriter: Pick<MessageDbWriter, "engine" | "errorShown" | "emitErrorMessage">;
  threadId: string;
  parentId: string | null;
  sequenceId: string | null;
  user: JwtPayloadType;
  t: AiStreamT;
  logger: EndpointLogger;
}): Promise<void> {
  const { dbWriter, threadId, parentId, sequenceId, user, t, logger } = params;
  const [reason] = dbWriter.engine.unsaved.values();
  if (reason === undefined) {
    return;
  }
  logger.error("[AI Stream] Answer has parts that were not saved", {
    threadId,
    messageIds: [...dbWriter.engine.unsaved.keys()],
    reason,
  });
  // An error the turn already shows says that the answer is incomplete.
  if (dbWriter.errorShown) {
    return;
  }
  try {
    await dbWriter.emitErrorMessage({
      threadId,
      errorType: StreamErrorType.STREAM_ERROR,
      error: fail({
        message: t("errors.answerNotSaved", { cause: reason }),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      }),
      parentId,
      sequenceId,
      user,
      causeKey: "errors.answerNotSaved",
    });
  } catch (error) {
    logger.error(
      "[AI Stream] Could not report the unsaved answer",
      parseError(error),
      { threadId },
    );
  }
}
