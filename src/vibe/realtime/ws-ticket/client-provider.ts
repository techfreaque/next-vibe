/**
 * The page's side of the upgrade ticket: an HTTP call (which carries the
 * cookies the WebSocket upgrade of some browsers lacks) that returns a
 * single-use ticket for the socket URL.
 */
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import type * as mutationExecutor from "../../unified-ui/hooks/mutation-executor";
import type { WsTicketProvider } from "../client/client";
import type * as definition from "./definition";

/**
 * The code of the call. It is part of the page's bundle, and its texts are
 * fetched when the provider is made: a page asks for a ticket only while its
 * connection is failing, when a further file would fail with it
 * (prod I1DcYI0k5R2Ym9y6 and togKshgufBBNNtAj: this file, after a lost line).
 */
const loadCall = async (): Promise<
  [typeof mutationExecutor, typeof definition]
> =>
  Promise.all([
    import(
      /* webpackMode: "eager" */ "../../unified-ui/hooks/mutation-executor"
    ),
    import(/* webpackMode: "eager" */ "./definition"),
  ]);

export function createWsTicketProvider(
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): WsTicketProvider {
  const prepared = loadCall().catch(() => null);
  return async () => {
    const [{ executeMutation }, { default: endpoints }] =
      (await prepared) ?? (await loadCall());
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
