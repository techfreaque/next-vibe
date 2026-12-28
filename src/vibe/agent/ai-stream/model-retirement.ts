import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { AgentEnvAvailability } from "../env-availability";
import { scopedTranslation } from "../models/i18n";
import { ModelSelectionType } from "../skills/enum";
import {
  type ChatModelOption,
  getBestChatModel,
  isChatModelId,
} from "./models";
import { chatModelDefinitions, ChatModelId } from "./models-definitions";

/** The closest available builds, in display order. None is substituted at send time. */
export function freeOfferAlternatives(modelId: string): readonly ChatModelId[] {
  return isChatModelId(modelId) &&
    modelId === ChatModelId.GLM_5_4_UNCENSORED_PROMO
    ? [
        ChatModelId.GLM_5_4_OBLITERATUS,
        ChatModelId.GLM_5_4_ABLITERATED,
        ChatModelId.GLM_5_3_UNCENSORED,
      ]
    : [];
}

export function freeOfferEndedMessage(
  modelId: string,
  locale: CountryLanguage,
): TranslatedKeyType | undefined {
  const definition = isChatModelId(modelId)
    ? chatModelDefinitions[modelId]
    : undefined;
  return definition?.retirement?.reason === "freeOfferEnded"
    ? scopedTranslation.scopedT(locale).t("freeOfferEnded", {
        model: definition.name,
      })
    : undefined;
}

export function availableFreeOfferAlternatives(
  modelId: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelOption[] {
  return freeOfferAlternatives(modelId).flatMap((id) => {
    const option = getBestChatModel(
      { selectionType: ModelSelectionType.MANUAL, manualModelId: id },
      user,
      availability,
    );
    return option ? [option] : [];
  });
}
