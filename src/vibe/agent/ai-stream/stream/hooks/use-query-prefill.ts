"use client";

/**
 * Prefilled chat links: `/threads/<folder>/new?q=<text>&model=<id>&skill=<id>`.
 * - `q` pre-fills the composer once
 * - `model` selects that exact chat model once it can run
 * - `skill` hands the skill to the onboarding controller, which adds it,
 *   makes it active and makes sure a companion exists
 * - `ref` was already attributed server-side by the page loader
 * Applied parameters are stripped, while an unavailable model stays in the URL.
 *
 * `q` writes to the new-thread draft, whether or not its composer has mounted.
 */

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import {
  usePathname,
  useSearchParams,
  useSilentHistory,
} from "next-vibe/ui/hooks/use-navigation";
import { getCurrentUrl } from "next-vibe/ui/lib/location";
import { useEffect, useLayoutEffect, useRef } from "react";

import { useProviderAvailability } from "../../../availability/env-availability-store";
import { NEW_MESSAGE_ID } from "../../../chat/enum";
import type { ChatSettingsGetResponseOutput } from "../../../chat/settings/definition";
import {
  adoptGuestLinkedModel,
  applyLinkedChatModel,
  resolveLinkedChatModel,
} from "../../../chat/settings/link-model";
import { useArrivalStore } from "../widget/selector/selector-onboarding/arrival-store";
import { useChatInputStore } from "./input-store";
import { getDraftKey } from "./use-input-autosave";

/** Query param carrying the prompt to pre-fill. */
export const PREFILL_QUERY_PARAM = "q";

/** Query param carrying the chat model id to select. */
export const PREFILL_MODEL_PARAM = "model";

/** Query param carrying the skill to start the chat with. */
export const PREFILL_SKILL_PARAM = "skill";

/** Referral code, attributed by the page loader; only stripped here. */
export const PREFILL_REF_PARAM = "ref";

/** Skill ids are slugs, UUIDs or `<skill>__<variant>`. */
const SKILL_PARAM_PATTERN = /^[\w-]{1,128}$/;

/** Only the address of a chat carries a prefill link. */
const CHAT_PATH = /^\/[^/]+\/threads(?:\/|$)/;

/** Hard cap so a crafted link cannot dump megabytes into storage. */
export const PREFILL_MAX_LENGTH = 4000;

export function buildPrefillUrl(
  pathname: string,
  search: string,
  options?: { preserveModel?: boolean },
): string {
  const params = new URLSearchParams(search);
  params.delete(PREFILL_QUERY_PARAM);
  if (!options?.preserveModel) {
    params.delete(PREFILL_MODEL_PARAM);
  }
  params.delete(PREFILL_SKILL_PARAM);
  params.delete(PREFILL_REF_PARAM);
  const rest = params.toString();
  return rest.length > 0 ? `${pathname}?${rest}` : pathname;
}

/**
 * Applying a link strips it from the address bar without telling the router, so
 * the router reports the link for as long as the page lives. Once a chat opened
 * from it, applying it again would put the address, and the page with it, back
 * on a new chat. Native has no address bar.
 */
export function linkStillInUrl(currentUrl: string, pathname: string): boolean {
  const url = new URL(currentUrl);
  if (!url.protocol.startsWith("http")) {
    return true;
  }
  return (
    // Going back, the next page shows while the chat is still there. The `q`
    // in its address is its own search.
    CHAT_PATH.test(pathname) &&
    url.pathname === pathname &&
    [
      PREFILL_QUERY_PARAM,
      PREFILL_MODEL_PARAM,
      PREFILL_SKILL_PARAM,
      PREFILL_REF_PARAM,
    ].some((param) => url.searchParams.has(param))
  );
}

export function useQueryPrefill({
  activeThreadId,
  rootFolderId,
  subFolderId,
  user,
  locale,
  initialSettings,
}: {
  activeThreadId: string | null;
  rootFolderId: DefaultFolderId;
  subFolderId: string | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
  /** SSR settings - seeds the settings cache when a model is linked. */
  initialSettings: ChatSettingsGetResponseOutput | null;
}): void {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replaceState } = useSilentHistory();
  const logger = useLogger();
  const availability = useProviderAvailability();

  const prefill = searchParams.get(PREFILL_QUERY_PARAM);
  const linkedModel = searchParams.get(PREFILL_MODEL_PARAM);
  const linkedSkill = searchParams.get(PREFILL_SKILL_PARAM);
  const linkedRef = searchParams.get(PREFILL_REF_PARAM);
  const setPendingSkillId = useArrivalStore((s) => s.setPendingSkillId);
  const search = searchParams.toString();
  const isNewThread =
    activeThreadId === null || activeThreadId === NEW_MESSAGE_ID;
  const selection =
    isNewThread && linkedModel !== null
      ? resolveLinkedChatModel(linkedModel, user, availability)
      : undefined;
  const modelId = selection?.status === "ready" ? selection.model.id : null;
  const consumedRef = useRef<{
    search: string;
    modelId: typeof modelId;
  } | null>(null);

  // A link in the address is newer than the one opened before signing in.
  const adoptsGuestLink =
    !user.isPublic &&
    isNewThread &&
    linkedModel === null &&
    linkedSkill === null;
  useEffect(() => {
    if (adoptsGuestLink) {
      void adoptGuestLinkedModel({
        fallbackSettings: initialSettings,
        user,
        logger,
        locale,
        availability,
      });
    }
  }, [adoptsGuestLink, initialSettings, user, logger, locale, availability]);

  useLayoutEffect(() => {
    const previous = consumedRef.current;
    if (
      (previous?.search === search && previous.modelId === modelId) ||
      (prefill === null &&
        linkedModel === null &&
        linkedSkill === null &&
        linkedRef === null) ||
      !linkStillInUrl(getCurrentUrl(), pathname)
    ) {
      return;
    }
    const prefillConsumed = previous?.search === search;
    consumedRef.current = { search, modelId };

    if (isNewThread && prefill !== null && !prefillConsumed) {
      const text = prefill.trim().slice(0, PREFILL_MAX_LENGTH);
      if (text.length > 0) {
        useChatInputStore
          .getState()
          .prefillDraft(
            getDraftKey(activeThreadId, rootFolderId, subFolderId),
            text,
            logger,
          );
      }
    }

    if (modelId !== null) {
      void applyLinkedChatModel({
        modelId,
        fallbackSettings: initialSettings,
        user,
        logger,
        locale,
      }).then((outcome) => {
        if (outcome === "reloading") {
          return undefined;
        }
        // Strip `?model=` only once persistence settled (not during a chunk
        // reload), so a reload triggered by a failed settings chunk keeps
        // `?model=` in the URL and applies it on the reloaded page.
        const currentUrl = getCurrentUrl();
        if (currentUrl) {
          try {
            const parsed = new URL(currentUrl);
            if (
              parsed.pathname === pathname &&
              parsed.searchParams.get(PREFILL_MODEL_PARAM) === linkedModel
            ) {
              replaceState(buildPrefillUrl(pathname, parsed.search));
            }
          } catch {
            // Ignore malformed URLs in non-browser environments.
          }
        }
        return undefined;
      });
    }

    // Not gated on isNewThread: right after an in-app navigation from a skill
    // page the navigation store can still hold the previous thread for a
    // render, and dropping the skill here (while the URL is stripped below)
    // left the old companion active. The arrival only switches the skill.
    if (
      !prefillConsumed &&
      linkedSkill !== null &&
      SKILL_PARAM_PATTERN.test(linkedSkill)
    ) {
      setPendingSkillId(linkedSkill);
    }

    replaceState(
      buildPrefillUrl(pathname, search, {
        preserveModel: isNewThread && linkedModel !== null,
      }),
    );
  }, [
    prefill,
    linkedModel,
    linkedSkill,
    linkedRef,
    setPendingSkillId,
    search,
    pathname,
    isNewThread,
    activeThreadId,
    rootFolderId,
    subFolderId,
    user,
    locale,
    initialSettings,
    modelId,
    logger,
    replaceState,
  ]);
}
