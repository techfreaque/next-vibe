/**
 * The page's side of the upgrade ticket: an HTTP call (which carries the
 * cookies the WebSocket upgrade of some browsers lacks) that returns a
 * single-use ticket for the socket URL.
 */
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import type { WsTicketProvider } from "./client";

export function createWsTicketProvider(
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): WsTicketProvider {
  return async () => {
    const [{ executeMutation }, { default: endpoints }] = await Promise.all([
      import("../../unified-ui/hooks/mutation-executor"),
      import("../ws-ticket/definition"),
    ]);
    const response = await executeMutation({
      endpoint: endpoints.POST,
      logger,
      requestData: { reason: "cookieless-upgrade" },
      pathParams: undefined,
      locale,
      user,
      // Minting another ticket changes nothing, so a call the network lost
      // right after a page resume is sent again once instead of logged
      // (prod 3e4e9qnqGcdAcT_q: 68 ms early failure, trigger after-page-resume).
      options: { retryIdempotentTransport: true },
    });
    return response.success ? response.data.ticket : null;
  };
}
