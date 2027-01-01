import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { describePin } from "../_shared/pinned-rules";
import {
  isValidPath,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { commitCortex, cortexCaller } from "../store/store";
import type { CortexPinResponseOutput } from "./definition";
import type { CortexPinT } from "./i18n";

export class CortexPinRepository {
  static async setPin({
    user,
    locale,
    path: rawPath,
    pinned,
    toolExecutionContext,
    platform,
    logger,
    t,
    changeId,
  }: {
    /** Calls made together share it. */
    changeId?: string | undefined;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    pinned: boolean;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
    logger: EndpointLogger;
    t: CortexPinT;
  }): Promise<ResponseType<CortexPinResponseOutput>> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    if (!isValidPath(path) || !path.startsWith(`${MEMORIES_PREFIX}/`)) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.invalidPath"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-pin-invalid-path",
      );
    }

    try {
      const caller = await cortexCaller({
        changeId,
        userId: user.id,
        user,
        locale,
        toolExecutionContext,
        platform,
      });
      const result = await commitCortex(caller, (store) =>
        store.pin(
          path,
          pinned,
          withRouteFailureSource(
            fail({
              message: t("post.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "cortex-pin-not-found",
          ),
        ),
      );
      if (!result.success) {
        return result;
      }
      const { pinned: isPinned = false, ...fit } = await describePin({
        userId: user.id,
        path,
        content: result.data.content,
        stored: result.data.frontmatter,
        locale,
        logger,
      });
      return success({ responsePath: path, responsePinned: isPinned, ...fit });
    } catch (error) {
      logger.error("Failed to change a Cortex pin", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
