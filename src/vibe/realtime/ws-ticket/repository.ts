import "server-only";

import { type CountryLanguage } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import type { AuthContext } from "../../identity/auth/base-auth-handler";
import { AuthRepository } from "../../identity/auth/repository";
import type { JwtPayloadType } from "../../identity/auth/types";
import { findWsSessionId } from "../../identity/auth/ws-auth";
import type { EndpointLogger } from "../../logger/types";
import { signWsTicket } from "../server/ws-ticket";
import type {
  WsTicketRequestOutput,
  WsTicketResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class WsTicketRepository {
  /** Mint a ticket for the identity the cookies of this request resolved to. */
  static async issue(
    data: WsTicketRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    context: Pick<AuthContext, "platform" | "request">,
  ): Promise<ResponseType<WsTicketResponseOutput>> {
    try {
      // The socket opened with this ticket ends with the session behind it.
      const token = user.isPublic
        ? undefined
        : await AuthRepository.getRequestAuthToken(
            { ...context, locale },
            logger,
          );
      const sessionId =
        token && !user.isPublic
          ? await findWsSessionId(token, user.id)
          : undefined;
      if (token && !sessionId) {
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("wsTicket.post.errors.unauthorized.description"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }
      const issued = await signWsTicket(user, Date.now(), sessionId);
      logger.info("[WS] Upgrade ticket issued", { reason: data.reason });
      return success(issued);
    } catch (error) {
      logger.error("[WS] Could not sign an upgrade ticket", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("wsTicket.post.errors.internal.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
