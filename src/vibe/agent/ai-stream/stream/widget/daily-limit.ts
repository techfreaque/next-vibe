import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../../../models/constants";
import {
  calculateCreditCost,
  isModelProviderAvailable,
} from "../../../models/models";
import { ContentLevelDB } from "../../../skills/enum";
import {
  type ChatModelOption,
  chatModelOptionsPool,
  isLegacyChatModel,
} from "../../models";
import {
  nextStepCredits,
  usualOutputTokens,
} from "../../repository/billing/step-price";

function estimatedCost(model: ChatModelOption): number {
  return calculateCreditCost(
    model,
    DEFAULT_INPUT_TOKENS,
    DEFAULT_OUTPUT_TOKENS,
  );
}

/**
 * The strongest chat model this caller can go on with after the current one
 * became too expensive: cheaper than it, startable by the server's own price
 * check on `remaining`, and of its content level, else of a freer one (that one
 * may ask for the 18+ consent). Null when none is.
 */
export function findLighterModel({
  remaining,
  currentModelId,
  user,
  availability,
  models = chatModelOptionsPool,
}: {
  remaining: number;
  currentModelId: string | undefined;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
  models?: readonly ChatModelOption[];
}): { model: ChatModelOption; cost: number } | null {
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const current = models.find(({ id }) => id === currentModelId);
  const currentCost = current ? estimatedCost(current) : Infinity;
  const freedom = current ? ContentLevelDB.indexOf(current.content) : 0;
  let best: { model: ChatModelOption; cost: number } | null = null;
  for (const model of models) {
    if (
      model.id === currentModelId ||
      (model.adminOnly === true && !isAdmin) ||
      !model.outputs.includes("text") ||
      isLegacyChatModel(model.id) ||
      ContentLevelDB.indexOf(model.content) < freedom ||
      !isModelProviderAvailable(model, availability, user)
    ) {
      continue;
    }
    const cost = estimatedCost(model);
    const toStart =
      cost === 0
        ? 0
        : nextStepCredits(
            model,
            null,
            DEFAULT_INPUT_TOKENS,
            usualOutputTokens(model),
          );
    if (cost >= currentCost || Math.max(cost, toStart) > remaining) {
      continue;
    }
    const sameLevel = model.content === current?.content;
    const bestSameLevel = best?.model.content === current?.content;
    if (!best || (sameLevel === bestSameLevel ? cost > best.cost : sameLevel)) {
      best = { model, cost };
    }
  }
  return best;
}
