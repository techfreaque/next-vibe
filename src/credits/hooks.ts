/**
 * Credit System Hooks
 * React hooks for credit balance, history, and purchase operations
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EndpointReturn } from "next-vibe/unified-ui/hooks/endpoint-types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useCallback, useMemo } from "react";

import { formatCreditAmount } from "@/products/credit-money";

import definitions, { type CreditsGetResponseOutput } from "./definition";
import { USER_LIMITS_PATH } from "./limits/constants";
import { LimitMode, LimitWindow } from "./limits/enum";
import { scopedTranslation as limitMessages } from "./limits/i18n";
import limitEndpoints from "./limits/mine/definition";
import { formatReset } from "./limits/windows";

export interface UseCreditsReturn extends EndpointReturn<typeof definitions> {
  /**
   * Refetch credits from server to sync with actual state
   */
  refetchCredits: () => void;
}

/**
 * Hook for fetching current user's credit balance with optimistic updates
 * Optimized with 10-second cache to reduce excessive API calls
 *
 * @param user - JWT payload for the current user
 * @param logger - Endpoint logger for tracking requests
 * @param initialData - Initial credit data from server, or null if not available (hook disabled when null)
 */
export function useCredits(
  user: JwtPayloadType,
  logger: EndpointLogger,
  // null: don't fetch (e.g. unauthenticated). undefined: fetch with no seed -
  // the server-side load failed, so never seed a fake zero balance.
  initialData: CreditsGetResponseOutput | null | undefined,
): UseCreditsReturn | null {
  const isEnabled = initialData !== null && Boolean(user.leadId);

  const endpoint = useEndpoint(
    definitions,
    {
      read: {
        // Pass initial data - this will populate the cache properly
        // When initialData is null, the hook is effectively disabled
        initialData: initialData ?? undefined,
        queryOptions: {
          refetchOnWindowFocus: isEnabled,
          staleTime: 10 * 1000, // 10 seconds cache to prevent excessive refetching
          enabled: isEnabled,
        },
      },
      subscribeToEvents: isEnabled,
    },
    logger,
    user,
  );

  /**
   * Refetch credits from server
   */
  const refetchCredits = useCallback(async () => {
    if (!endpoint.read?.refetch) {
      logger.warn("Credits refetch not available");
      return;
    }
    await endpoint.read.refetch();
  }, [endpoint.read, logger]);

  const result = useMemo(
    () => ({
      ...endpoint,
      refetchCredits,
    }),
    [endpoint, refetchCredits],
  );

  // Return null when disabled (no initial data provided) - after all hooks are called
  if (!isEnabled) {
    return null;
  }

  return result;
}

/**
 * Why the account's free credits are (or are not) active, for prompts outside
 * the credits pages (chat out-of-credits card). Reads the shared balance
 * cache; no WS subscription (the balance owner subscribes).
 */
export function useFreeCreditsStatus(
  user: JwtPayloadType,
  logger: EndpointLogger,
  enabled: boolean,
): CreditsGetResponseOutput["freeStatus"] | undefined {
  const endpoint = useEndpoint(
    definitions,
    {
      read: {
        queryOptions: {
          enabled: enabled && !user.isPublic,
          staleTime: 10 * 1000,
        },
      },
    },
    logger,
    user,
  );
  const response = endpoint.read?.response;
  return response?.success ? response.data.freeStatus : undefined;
}

/**
 * The account's spendable balance from the shared cache (no WS subscription,
 * the balance owner subscribes). undefined while loading or disabled.
 */
export function useCreditsTotal(
  user: JwtPayloadType,
  logger: EndpointLogger,
  enabled: boolean,
): number | undefined {
  return useCreditsBalance(user, logger, enabled)?.total;
}

/**
 * Total and free credit balances from the shared cache (no WS subscription,
 * the balance owner subscribes). Refetches on window focus when active so a
 * top-up in another tab clears client-side free-tier blocks immediately.
 */
export function useCreditsBalance(
  user: JwtPayloadType,
  logger: EndpointLogger,
  enabled: boolean,
): { total: number; free: number } | undefined {
  const active = enabled && !user.isPublic;
  const endpoint = useEndpoint(
    definitions,
    {
      read: {
        queryOptions: {
          enabled: active,
          refetchOnWindowFocus: active,
          staleTime: 10 * 1000,
        },
      },
    },
    logger,
    user,
  );
  const response = endpoint.read?.response;
  return response?.success
    ? { total: response.data.total, free: response.data.free }
    : undefined;
}

export interface LimitNotice {
  title: string;
  detail: string | null;
  action: { label: string; href: string };
}

/**
 * Which limit stopped this account, when it starts again and what to do, in
 * the viewer's language and with the numbers of now.
 */
export function useLimitNotice(
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): LimitNotice {
  const { t } = limitMessages.scopedT(locale);
  const endpoint = useEndpoint(
    limitEndpoints,
    { read: { queryOptions: { enabled: !user.isPublic, staleTime: 0 } } },
    logger,
    user,
  );
  const response = endpoint.read?.response;
  const mine = response?.success ? response.data : undefined;
  const limits = (mine?.limits ?? []).flatMap(({ amount, ...limit }) =>
    amount === null
      ? []
      : [{ ...limit, amount, left: Math.max(0, amount - limit.used) }],
  );
  const [reached] = limits
    .filter(({ left }) => left === 0)
    // The server names the same one: the last to start again, then the longer.
    .toReversed()
    .toSorted((a, b) => b.resetsAt.getTime() - a.resetsAt.getTime());
  const [tightest] = limits.toSorted((a, b) => a.left - b.left);
  const shown = reached ?? tightest;
  const resetsAt =
    shown && mine ? formatReset(shown.resetsAt, mine.timeZone, locale) : "";
  const action = {
    label: t(mine?.mode === LimitMode.ASK ? "mine.formTitle" : "mine.title"),
    href: `/${locale}${USER_LIMITS_PATH}`,
  };
  if (!shown) {
    return { title: t("mine.notEnough"), detail: null, action };
  }
  const limit = formatCreditAmount(shown.amount, locale);
  if (reached) {
    const params = { limit, resetsAt };
    return {
      title:
        shown.window === LimitWindow.DAY
          ? t("refused.day.reached", params)
          : shown.window === LimitWindow.WEEK
            ? t("refused.week.reached", params)
            : t("refused.month.reached", params),
      detail: mine?.mode === LimitMode.ASK ? null : t("refused.contact"),
      action,
    };
  }
  const used = t("user.used", {
    used: formatCreditAmount(shown.used, locale),
    limit,
  });
  return {
    title: t("mine.notEnough"),
    detail: `${t(shown.window)}: ${used}. ${t("user.resets", { at: resetsAt })}`,
    action,
  };
}
