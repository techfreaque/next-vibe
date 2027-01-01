import type { ResponseType } from "next-vibe/core/route/response.schema";
import { pageLifecycle } from "next-vibe/logger/page-lifecycle";

import type { LogoutPostResponseOutput } from "./definition";
import { isLogoutSessionGone } from "./session-gone";

const signingOut = new Set<string>();
const signedOut = new Set<string>();

/**
 * Account menus, repeated clicks and the online retry share one logout. It
 * lasts until the page is gone: the signed-out page stays tappable while the
 * login page loads, and a second logout would be refused and cut by that
 * navigation (prod alnFnL96Uy0GKg56).
 */
export function sendOneLogout(
  identity: string,
  send: () => Promise<ResponseType<LogoutPostResponseOutput>>,
  isLeaving: () => boolean = () => pageLifecycle().isLeaving(),
): void {
  if (signingOut.has(identity) || (signedOut.has(identity) && isLeaving())) {
    return;
  }
  signingOut.add(identity);
  signedOut.delete(identity);
  void send()
    .then((result) => {
      if (result.success || isLogoutSessionGone(result)) {
        signedOut.add(identity);
      }
      return undefined;
    })
    .finally(() => signingOut.delete(identity));
}
