/**
 * Single Skill Hooks
 * React hooks for single skill operations (get, update, delete)
 */

"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EndpointReturn } from "next-vibe/unified-ui/hooks/endpoint-types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import { isValidSkillLookupId } from "../../chat/slugify";
import { buildDefaultSkillGetResponse } from "../default-skill-response";
import type { SkillGetResponseOutput } from "./definition";
import definitions from "./definition";

/**
 * Hook for fetching a single skill by ID
 *
 * Features:
 * - Resolves built-in default skills synchronously with staleTime: Infinity
 *   (no network fetch or aborted streams when switching default variants)
 * - Fetches custom skills from the API
 * - Returns full skill details
 */
export function useSkill(
  skillId: string | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  /** SSR-prefetched skill data - pre-populates React Query cache, skips initial fetch */
  initialData?: SkillGetResponseOutput | null,
): SkillEndpointReturn {
  const { locale } = useTranslation();
  const canLookup = isValidSkillLookupId(skillId);
  const builtInSkillData = useMemo(
    () => (canLookup ? buildDefaultSkillGetResponse(skillId, locale) : null),
    [canLookup, skillId, locale],
  );
  const resolvedInitialData = initialData ?? builtInSkillData ?? undefined;
  const isBuiltIn = builtInSkillData !== null;
  const options = useMemo(
    () => ({
      read: {
        queryOptions: {
          // Only enable during SSR if we have initialData to hydrate from.
          // Without it, SSR would fetch and render skill content that the client can't
          // match on initial render (no data yet) → hydration mismatch → blank flash.
          enabled:
            canLookup &&
            (resolvedInitialData !== undefined ||
              typeof window !== "undefined"),
          refetchOnWindowFocus: false,
          staleTime: isBuiltIn ? Infinity : 5 * 60 * 1000,
        },
        urlPathParams: { id: canLookup ? (skillId ?? "") : "" },
        initialData: resolvedInitialData,
      },
      update: {
        urlPathParams: { id: skillId ?? "" },
      },
      delete: {
        urlPathParams: { id: skillId ?? "" },
      },
    }),
    [canLookup, skillId, resolvedInitialData, isBuiltIn],
  );
  return useEndpoint(definitions, options, logger, user);
}

export type SkillEndpointReturn = EndpointReturn<typeof definitions>;
