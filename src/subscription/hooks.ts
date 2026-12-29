/**
 * Subscription API Hooks
 * Production-ready hooks for comprehensive subscription management
 */

"use client";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EndpointReturn } from "next-vibe/unified-ui/hooks/endpoint-types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useContext } from "react";

import definitions from "./definition";
import { InitialSubscriptionContext } from "./initial-subscription-context";

/**
 * Hook for subscription management
 * Provides both query (GET) and mutation (POST/PUT/DELETE) operations
 */
export function useSubscription(
  logger: EndpointLogger,
  user: JwtPayloadType,
  enabled = true,
): EndpointReturn<typeof definitions> {
  const initial = useContext(InitialSubscriptionContext);
  return useEndpoint(
    definitions,
    {
      read: {
        initialData: initial ?? undefined,
        queryOptions: {
          enabled: enabled && (!user.isPublic || Boolean(user.leadId)),
          refetchOnWindowFocus: true,
          // The page loader reads the plan from the database only: checkout
          // providers and the like still come from the endpoint right after.
          staleTime: initial ? 0 : 60 * 1000,
        },
      },
    },
    logger,
    user,
  );
}
