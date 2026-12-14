import "server-only";

import { type CountryLanguage } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { signWsTicket } from "../server/ws-ticket";
import type { WsTicketResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export class WsTicketRepository {
  /** Mint a ticket for the identity the cookies of this request resolved to. */
  static async issue(
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WsTicketResponseOutput>> {
    try {
      return success(await signWsTicket(user));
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
