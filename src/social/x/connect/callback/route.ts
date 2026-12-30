// oxlint-disable boilerplate/route-pattern -- X sends the browser here and needs a redirect, not an endpoint answer
import "server-only";

import { coreClientEnv } from "next-vibe/core/env-client";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { finishSignIn } from "../../account";
import { X_POSTS_ALIAS, type XSignInResult } from "../../constants";

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  // The random state proves that an admin of this instance started the sign-in.
  const result: XSignInResult =
    code && state
      ? await finishSignIn(
          code,
          state,
          createEndpointLogger(false, defaultLocale),
        )
      : "declined";
  return Response.redirect(
    `${coreClientEnv.NEXT_PUBLIC_APP_URL}/${defaultLocale}/tools/${X_POSTS_ALIAS}?signIn=${result}`,
    302,
  );
}
