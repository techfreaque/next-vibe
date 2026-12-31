import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { isModelApproved } from "next-vibe/agent/models/access/rules";
import { findModelDefinition } from "next-vibe/agent/models/all-models";
import type { ModelOptionBase } from "next-vibe/agent/models/models";
import { unavailableModelMessage } from "next-vibe/agent/models/selection/unavailable-model-message";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { V1T } from "../i18n";

/**
 * Why a requested model does not run: not approved for the key's owner, with
 * the ids that are, or simply not a model of this server.
 */
export async function missingModelMessage(params: {
  requested: string;
  /** The catalog id behind the requested spelling. */
  modelId?: string;
  offered: (
    availability: Awaited<ReturnType<typeof getEnvAvailability>>,
  ) => readonly ModelOptionBase[];
  user: JwtPayloadType;
  locale: CountryLanguage;
  t: V1T;
  /** Said when the model is not one of this server. */
  unknown?: TranslatedKeyType;
}): Promise<TranslatedKeyType> {
  const { requested, modelId = requested, offered, user, locale, t } = params;
  const availability = await getEnvAvailability();
  const model = findModelDefinition(modelId);
  return model &&
    !isModelApproved(modelId, availability.installationModels, user)
    ? unavailableModelMessage({
        locale,
        user,
        modelId,
        model,
        offered: offered(availability).map((option) => ({
          ...option,
          name: option.id,
        })),
        availability,
      })
    : (params.unknown ?? t("openai.modelNotFound", { model: requested }));
}
