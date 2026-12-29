/**
 * Single Skill Hooks
 * React hooks for single skill operations (get, update, delete)
 */

"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import { isValidSkillLookupId } from "../../chat/slugify";
import {
  buildDefaultSkillFacts,
  type SkillFacts,
} from "../default-skills/_shared/default-skill-response";
import type { SkillGetResponseOutput } from "./definition";
import definitions from "./definition";

/**
 * What a chat page shows of a skill: name, icon, models, tools. Not its prompt.
 *
 * - Built-in skills resolve at once from the code (no request, no aborted
 *   streams when switching variants). They never enter the cache of
 *   GET /skills/[id]: whoever opens the details or edits a copy reads that
 *   entry and must find the server's whole answer, prompt included.
 * - Custom skills come from the API.
 */
export function useSkill(
  skillId: string | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  /** SSR-prefetched data of a custom skill - pre-populates React Query cache, skips initial fetch */
  initialData?: SkillGetResponseOutput | null,
): SkillHookReturn {
  const { locale } = useTranslation();
  const canLookup = isValidSkillLookupId(skillId);
  const builtInSkill = useMemo(
    () => (canLookup ? buildDefaultSkillFacts(skillId, locale) : null),
    [canLookup, skillId, locale],
  );
  const fetchId = canLookup && !builtInSkill ? (skillId ?? "") : "";
  const fetchedInitialData = fetchId ? (initialData ?? undefined) : undefined;
  const options = useMemo(
    () => ({
      read: {
        queryOptions: {
          // Only enable during SSR if we have initialData to hydrate from.
          // Without it, SSR would fetch and render skill content that the client can't
          // match on initial render (no data yet) → hydration mismatch → blank flash.
          enabled:
            fetchId !== "" &&
            (fetchedInitialData !== undefined || typeof window !== "undefined"),
          refetchOnWindowFocus: false,
          staleTime: 5 * 60 * 1000,
        },
        urlPathParams: { id: fetchId },
        initialData: fetchedInitialData,
      },
    }),
    [fetchId, fetchedInitialData],
  );
  const { read } = useEndpoint(definitions, options, logger, user);
  return { read: { data: builtInSkill ?? read?.data } };
}

export interface SkillHookReturn {
  read: { data: SkillFacts | undefined };
}
