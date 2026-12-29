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

import type { CortexProtectionModeValue } from "../enum";
import {
  isValidPath,
  isWritablePath,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { commitCortex, cortexCaller } from "../store/store";
import type { CortexProtectResponseOutput } from "./definition";
import type { CortexProtectT } from "./i18n";

export class CortexProtectRepository {
  static async setProtection({
    user,
    locale,
    path: rawPath,
    protectionMode,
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
    protectionMode: CortexProtectionModeValue;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
    logger: EndpointLogger;
    t: CortexProtectT;
  }): Promise<ResponseType<CortexProtectResponseOutput>> {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    if (!isValidPath(path) || path === "/" || !isWritablePath(path, locale)) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.invalidPath"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-protect-invalid-path",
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
        store.protect(
          path,
          protectionMode,
          withRouteFailureSource(
            fail({
              message: t("post.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "cortex-protect-not-found",
          ),
        ),
      );
      if (!result.success) {
        return result;
      }
      return success({
        responsePath: path,
        responseProtectionMode: result.data.protectionMode,
      });
    } catch (error) {
      logger.error(
        "Failed to update Cortex protection mode",
        parseError(error),
      );
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
