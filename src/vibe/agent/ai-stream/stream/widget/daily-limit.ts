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
import {
  type ChatModelOption,
  chatModelOptionsPool,
  isLegacyChatModel,
} from "../../models";

/**
 * The strongest chat model this caller can run whose turn cost (same
 * estimate the server gates on) fits `remaining`. Null when none fits.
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
  let best: { model: ChatModelOption; cost: number } | null = null;
  for (const model of models) {
    if (
      model.id === currentModelId ||
      (model.adminOnly === true && !isAdmin) ||
      !model.outputs.includes("text") ||
      isLegacyChatModel(model.id) ||
      !isModelProviderAvailable(model, availability, user)
    ) {
      continue;
    }
    const cost = calculateCreditCost(
      model,
      DEFAULT_INPUT_TOKENS,
      DEFAULT_OUTPUT_TOKENS,
    );
    if (cost > remaining) {
      continue;
    }
    if (!best || cost > best.cost) {
      best = { model, cost };
    }
  }
  return best;
}
