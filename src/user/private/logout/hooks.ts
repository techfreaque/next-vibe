/**
 * Logout API Hooks
 *
 * Hooks for interacting with the Logout API.
 * Most of the implementation details are handled by the next-vibe package.
 */

import { onlineManager } from "@tanstack/react-query";
import { platform } from "next-vibe/core/env-client";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import { scopedTranslation as authScopedTranslation } from "next-vibe/identity/auth/i18n";
import { AuthClientRepository } from "next-vibe/identity/auth/repository-client";
import { broadcastAuthChange } from "next-vibe/identity/auth/tab-sync";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { ToastAction } from "next-vibe/ui/components/toast";
import { useToast } from "next-vibe/ui/hooks/use-toast";
import { assignUrl } from "next-vibe/ui/lib/location";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { createElement, useCallback, useEffect, useRef } from "react";

import definitions from "@/credits/definition";

import logoutEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import {
  flushPendingLogoutRevoke,
  savePendingLogoutRevoke,
} from "./pending-revoke";
import { logoutFailureAction } from "./session-gone";
import {
  handLogoutToNextPage,
  takeUnfinishedLogout,
} from "./unfinished-logout";

const signingOut = new Set<string>();

/****************************
 * MUTATION HOOKS
 ****************************/

/**
 * Hook for logout functionality
 *
 * Features:
 * - Handles token removal
 * - Provides success notifications
 * - Redirects to login page with page refresh
 * - Refreshes user state
 *
 * @returns Logout function
 */
export function useLogout(
  logger: EndpointLogger,
  user: JwtPayloadType,
): () => void {
  const { toast } = useToast();
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: authT } = authScopedTranslation.scopedT(locale);
  const retryToast = useRef<{ dismiss: () => void } | null>(null);
  const stopOnlineRetry = useRef<(() => void) | null>(null);
  const sendRef = useRef<() => void>(() => undefined);

  // Native: a revoke kept from an earlier failed logout is sent on start and
  // whenever the network comes back, until the server confirms it.
  useEffect(() => {
    if (!platform.isReactNative) {
      return undefined;
    }
    void flushPendingLogoutRevoke(logger, locale);
    return onlineManager.subscribe((online) => {
      if (online) {
        void flushPendingLogoutRevoke(logger, locale);
      }
    });
  }, [logger, locale]);

  useEffect(
    () => (): void => {
      stopOnlineRetry.current?.();
    },
    [],
  );

  const completeLogout = async (): Promise<void> => {
    stopOnlineRetry.current?.();
    stopOnlineRetry.current = null;
    retryToast.current?.dismiss();
    retryToast.current = null;
    toast({
      title: t("success.title"),
      description: t("success.description"),
      variant: "default",
    });

    // remove react native token - web token is already cleared by server
    await AuthClientRepository.removeAuthToken(logger, authT);
    // Other open tabs drop the session too, without a reload.
    broadcastAuthChange("logout", logger);
    // Invalidate credits queries to trigger refetch with new auth state
    await apiClient.refetchEndpoint(definitions.GET, logger);

    // Use assignUrl for full page refresh
    // eslint-disable-next-line react-compiler/react-compiler
    assignUrl(`/${locale}/user/login`);
  };

  const logout = useApiMutation(logoutEndpoints.POST, logger, user, {
    onSuccess: completeLogout,
    onError: async ({ error }) => {
      const action = logoutFailureAction(error, platform.isReactNative);
      if (action === "complete") {
        await completeLogout();
        return;
      }
      if (action === "queue-revoke") {
        // The device token is the whole native login: dropping it logs the
        // user out here. Keep it for the server revoke, sent again later.
        const stored = await AuthClientRepository.getAuthToken(logger, authT);
        if (stored.success && stored.data && !user.isPublic) {
          await savePendingLogoutRevoke({ token: stored.data, user }, logger);
        }
        await completeLogout();
        return;
      }
      // Web: the session cookie lives until the server clears it, so the
      // user is still signed in. Say so, retry when the network is back, and
      // let them retry by hand.
      logger.debug("Logout did not reach the server, retrying", {
        errorKey: error.errorType.errorKey,
      });
      retryToast.current?.dismiss();
      retryToast.current = toast({
        variant: "destructive",
        title: t("retry.title"),
        description: t("retry.description"),
        duration: Number.POSITIVE_INFINITY,
        action: createElement(
          ToastAction,
          {
            altText: t("retry.action"),
            onClick: () => sendRef.current(),
          },
          t("retry.action"),
        ),
      });
      stopOnlineRetry.current ??= onlineManager.subscribe((online) => {
        if (online) {
          sendRef.current();
        }
      });
    },
  });

  const send = useCallback((): void => {
    const identity = user.isPublic ? user.leadId : user.id;
    if (signingOut.has(identity)) {
      return;
    }
    // Account menus, repeated clicks and the online retry share one logout.
    // Otherwise one request can navigate away while another still awaits
    // its answer, even though both represent the same action.
    signingOut.add(identity);
    // A repeat of a logout that reached us answers "not signed in", which
    // counts as done, so every network loss is resent (after reconnect).
    const sent = logout
      .mutateAsync({
        retryPreRequestTransport: {
          idempotent: true,
          nextPageFinishes: !platform.isReactNative,
        },
      })
      .finally(() => signingOut.delete(identity));
    if (!platform.isReactNative) {
      void handLogoutToNextPage(identity, sent, logger);
    }
  }, [logger, logout, user]);
  useEffect(() => {
    sendRef.current = send;
    if (!platform.isReactNative && takeUnfinishedLogout(user, logger)) {
      send();
    }
  }, [logger, send, user]);

  return send;
}
