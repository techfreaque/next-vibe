"use client";

import { broadcastAuthChange } from "next-vibe/identity/auth/tab-sync";
import type { EndpointLogger } from "next-vibe/logger/types";
import { replaceUrl } from "next-vibe/ui/lib/location";

/** Store ownership before announcing the new identity to other tabs. */
export async function finishBrowserSignup(
  redirectTo: string,
  incognitoAccountId: string | undefined,
  logger: EndpointLogger,
): Promise<void> {
  if (incognitoAccountId) {
    const { keepIncognitoChatsForNewAccount } =
      await import("next-vibe/agent/chat/incognito/storage");
    await keepIncognitoChatsForNewAccount(incognitoAccountId, logger);
  }
  broadcastAuthChange("signup", logger);
  replaceUrl(redirectTo);
}
