import "server-only";

import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import type { CortexViewTypeValue } from "../enum";
import {
  isValidPath,
  isWritablePath,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import {
  commitCortex,
  cortexCaller,
  isProtectionRefusal,
} from "../store/store";
import mkdirDefinitions from "./definition";
import { type CortexMkdirT, scopedTranslation } from "./i18n";

export class CortexMkdirRepository {
  static async createDirectory({
    userId,
    user,
    locale,
    path: rawPath,
    viewType,
    createParents = true,
    logger,
    t,
    relayed = false,
    toolExecutionContext,
    platform,
  }: {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    path: string;
    viewType?: CortexViewTypeValue;
    createParents?: boolean;
    logger: EndpointLogger;
    t: CortexMkdirT;
    /**
     * True when invoked from a cross-instance applier (the mkdir was already
     * performed on the origin and relayed here). Suppresses the `node-written`
     * emit so the event is not relayed back, preventing an infinite ping-pong.
     */
    relayed?: boolean;
    /** Where the call came from: decides who made the change. */
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<
    ResponseType<{
      responsePath: string;
      created: boolean;
    }>
  > {
    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);

    if (!isValidPath(path)) {
      return fail({
        message: t("post.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    if (!isWritablePath(path, locale)) {
      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    if (path === "/documents") {
      return fail({
        message: t("post.errors.conflict.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    try {
      const caller = await cortexCaller({
        userId,
        user,
        locale,
        toolExecutionContext,
        platform,
        relayed,
      });
      // An existing folder keeps its files; a view is applied to it.
      const made = await commitCortex(caller, (store) =>
        store.folder(path, { viewType, createParents }),
      );
      if (!made.success) {
        return made;
      }
      if (!made.data.created) {
        return success({ responsePath: path, created: false });
      }

      logger.info(
        `Cortex mkdir: ${path}${viewType ? ` (viewType: ${viewType})` : ""}`,
      );

      // This op owns its `node-written` event: the mkdir the user submitted
      // (requestFields). The peer's onRemoteEvent re-runs createDirectory.
      // Server-only. Suppressed when applying a relayed mkdir (avoids re-relay
      // ping-pong).
      if (!relayed) {
        createEndpointEmitter(
          mkdirDefinitions.POST,
          logger,
          user,
        )("node-written", {
          requestData: { path, viewType, createParents },
        });
      }

      return success({ responsePath: path, created: true });
    } catch (error) {
      logger.error("Cortex mkdir failed", parseError(error), { path });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Cross-instance applier for `node-written`: re-run the mkdir on this instance
   * with the relayed inputs. Reuses createDirectory so there is one code path.
   */
  static async applyRemoteMkdir({
    requestData,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof mkdirDefinitions.POST,
    "node-written"
  >): Promise<void> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await this.createDirectory({
      userId: user.id,
      user,
      locale: defaultLocale,
      path: requestData.path,
      viewType: requestData.viewType,
      createParents: requestData.createParents,
      logger,
      t,
      relayed: true,
      toolExecutionContext: rootlessToolExecutionContext(),
      platform: Platform.NEXT_API,
    });
    if (!result.success) {
      if (isProtectionRefusal(result)) {
        logger.info("Remote cortex mkdir kept out by the protection here");
        return;
      }
      logger.error("Failed to apply remote cortex mkdir", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(mkdirDefinitions.POST, logger, user, {
      fanOut: false,
    })("node-written", {
      requestData: {
        path: requestData.path,
        viewType: requestData.viewType,
        createParents: requestData.createParents,
      },
    });
  }
}
