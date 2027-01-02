/**
 * Users whose calls the browser answers itself.
 *
 * An endpoint picks a client route for some of its requests (incognito chats).
 * A page picks it for everything inside it: it renders the app for a user of
 * its own and brings the routes for them, such as a sample company whose
 * records exist only in the page. No call of that user goes to the server,
 * also not when a route is missing. Lists and records ask these routes too for
 * the pages and actions they offer, so nobody is offered one without an answer.
 */

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { ClientHandlerReturnType } from "../../core/route/client-handler";
import type { JwtPayloadType } from "../../identity/auth/types";

export type BrowserRoute = Pick<
  ClientHandlerReturnType<
    CreateApiEndpointAny["types"]["RequestOutput"],
    CreateApiEndpointAny["types"]["ResponseOutput"],
    CreateApiEndpointAny["types"]["UrlVariablesOutput"]
  >,
  "handler"
> & { endpoint: CreateApiEndpointAny };

/** The route of a tool name (`endpointToToolName`), or null without one. */
export type GetBrowserRoute = (
  toolName: string,
) => Promise<BrowserRoute | null>;

declare global {
  // One list per page, also after a hot update of this file.
  var __vibeBrowserRoutes: Map<string, GetBrowserRoute> | undefined;
}

const routes = (globalThis.__vibeBrowserRoutes ??= new Map());

/** Answers every call of this user in the browser until the returned release. */
export function answerInBrowser(
  user: JwtPayloadType,
  getRoute: GetBrowserRoute,
): () => void {
  const { leadId } = user;
  if (!leadId) {
    return () => undefined;
  }
  routes.set(leadId, getRoute);
  return () => {
    if (routes.get(leadId) === getRoute) {
      routes.delete(leadId);
    }
  };
}

export function browserRoutesOf(
  user: JwtPayloadType | undefined,
): GetBrowserRoute | undefined {
  return user?.leadId ? routes.get(user.leadId) : undefined;
}
