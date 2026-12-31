/**
 * The chat models a refusal names as the way forward: models this user may
 * run on this instance that pass the refusal's own test (a larger context
 * window, another host), one entry per model. Same or less filtered content
 * first (an uncensored chat is not pointed at a mainstream model while an
 * uncensored one qualifies), then cheapest, one per maker before repeats.
 *
 * Shared by the context-window refusal and the host content refusal, so
 * every "pick another model" message names real choices the same way.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import {
  ApiProvider,
  getModelPrice,
  isModelProviderAvailable,
  meetsRangeConstraint,
} from "../../../models/models";
import { ContentLevelDB } from "../../../skills/enum";
import type { ChatModelOption } from "../../models";
import { chatModelOptionsPool, isLegacyChatModel } from "../../models";

/** How many models a refusal names. */
export const MAX_SUGGESTED_MODELS = 3;

export function suggestChatModels(params: {
  current: Pick<ChatModelOption, "id" | "content">;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
  /**
   * The refusal's test on the route a turn of the model would take first
   * (its first route this user may run here).
   */
  qualifies: (route: ChatModelOption) => boolean;
  /** Tie-break after content and price (lower first). */
  tieBreak?: (a: ChatModelOption, b: ChatModelOption) => number;
  limit?: number;
}): ChatModelOption[] {
  const { current, user, availability, qualifies } = params;
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const seen = new Set<string>([current.id]);
  const byId = new Map<string, ChatModelOption>();
  for (const option of chatModelOptionsPool) {
    if (
      seen.has(option.id) ||
      isLegacyChatModel(option.id) ||
      option.apiProvider === ApiProvider.NATIVE_AGENT ||
      option.apiProvider === ApiProvider.CLAUDE_CODE ||
      (option.adminOnly === true && !isAdmin) ||
      !isModelProviderAvailable(option, availability, user)
    ) {
      continue;
    }
    seen.add(option.id);
    if (qualifies(option)) {
      byId.set(option.id, option);
    }
  }
  const keepsContent = (option: ChatModelOption): number =>
    meetsRangeConstraint(
      option.content,
      { min: current.content },
      ContentLevelDB,
    )
      ? 0
      : 1;
  const ranked = [...byId.values()].toSorted(
    (a, b) =>
      keepsContent(a) - keepsContent(b) ||
      getModelPrice(a) - getModelPrice(b) ||
      (params.tieBreak?.(a, b) ?? 0),
  );
  // One model per maker first: three variants of one model read as one
  // choice, not three.
  const limit = params.limit ?? MAX_SUGGESTED_MODELS;
  const makers = new Set<string>();
  const picked: ChatModelOption[] = [];
  for (const option of ranked) {
    if (picked.length < limit && !makers.has(option.provider)) {
      makers.add(option.provider);
      picked.push(option);
    }
  }
  for (const option of ranked) {
    if (picked.length < limit && !picked.includes(option)) {
      picked.push(option);
    }
  }
  return picked.toSorted((a, b) => ranked.indexOf(a) - ranked.indexOf(b));
}
