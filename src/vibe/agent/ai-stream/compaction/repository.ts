import "server-only";

import {
  ErrorResponseTypes,
  fail,
  success,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { postCompactionHub } from "../repository/compacting/notice";
import type definitions from "./definition";
import type { scopedTranslation } from "./i18n";

export async function chooseCompaction(
  data: typeof definitions.POST.types.RequestOutput,
  user: JwtPayloadType,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
  logger: EndpointLogger,
): Promise<ResponseType<typeof definitions.POST.types.ResponseOutput>> {
  if (user.isPublic) {
    return fail({
      message: t("notice.chooseFailed"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  try {
    const response = await postCompactionHub({
      type: "choose",
      userId: user.id,
      threadId: data.threadId,
      id: data.id,
      choice: data.saveState ? "save" : "shorten",
    });
    if (response.ok) {
      return success({ sent: true });
    }
    logger.error("Chat compaction hub refused the choice", {
      status: response.status,
    });
  } catch (error) {
    logger.error(
      "Could not send the chat compaction choice",
      parseError(error),
    );
  }
  return fail({
    message: t("notice.chooseFailed"),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}
