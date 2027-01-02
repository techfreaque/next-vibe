import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import {
  type ChatModelOption,
  chatModelOptionsPool,
  getBestChatModel,
  getChatModelSuccessorSuggestion,
  isChatModelId,
  isRetiredChatModel,
} from "../../ai-stream/models";
import {
  chatModelDefinitions,
  ChatModelId,
} from "../../ai-stream/models-definitions";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import {
  endedProviderRoute,
  type EndedRoute,
} from "../../availability/route-availability";
import { ModelSelectionType } from "../../skills/enum";
import { scopedTranslation } from "../i18n";
import { ApiProvider, isApiProviderAvailable } from "../models";

/** A pause of the model by its provider, with its end in the viewer's time. */
export function modelPausedMessage(
  until: number | undefined,
  locale: CountryLanguage,
): TranslatedKeyType {
  return scopedTranslation
    .scopedT(locale)
    .t("selector.pickCannotRun.providerPaused", {
      time:
        until === undefined
          ? ""
          : new Intl.DateTimeFormat(stableIntlLocale(locale), {
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(until)),
    });
}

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
  ended?: EndedRoute,
): TranslatedKeyType | undefined {
  const definition = isChatModelId(modelId)
    ? chatModelDefinitions[modelId]
    : undefined;
  return definition &&
    (definition.retirement?.reason === "freeOfferEnded" ||
      ended?.code === "free_tier_ended")
    ? scopedTranslation.scopedT(locale).t("freeOfferEnded", {
        model: definition.name,
      })
    : undefined;
}

/**
 * The refusal of a retired model. It names the replacement, so an API caller can
 * act on it like the chat's notice does. Nothing moves there on its own.
 */
export function retiredChatModelMessage(
  modelId: ChatModelId,
  locale: CountryLanguage,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  ended?: EndedRoute,
): TranslatedKeyType {
  const freeOffer = freeOfferEndedMessage(modelId, locale, ended);
  if (freeOffer) {
    return freeOffer;
  }
  const { t } = aiStreamTranslation.scopedT(locale);
  const model = chatModelDefinitions[modelId].name;
  const successor = getChatModelSuccessorSuggestion(
    modelId,
    user,
    availability,
  );
  return successor
    ? t("modelRetiredNotice", { model, successor: successor.name })
    : t("errors.modelRetired", { model });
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

/** A temporary pause or a missing key does not turn a configured sibling into a retirement. */
export function endedChatModelRoute(
  modelId: string,
  availability: AgentEnvAvailability,
  user?: JwtPayloadType,
  accepts: (option: ChatModelOption) => boolean = () => true,
): EndedRoute | undefined {
  if (!isChatModelId(modelId) || !availability.endedRoutes?.length) {
    return undefined;
  }
  const admin =
    user && !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  let ended: EndedRoute | undefined;
  for (const route of chatModelOptionsPool) {
    if (
      route.id !== modelId ||
      !accepts(route) ||
      (route.adminOnly === true && !admin) ||
      (route.quotaFirst === true && !availability.gabPlanRoutes) ||
      (availability.unbottledForce &&
        route.apiProvider !== ApiProvider.UNBOTTLED) ||
      !isApiProviderAvailable(route.apiProvider, availability)
    ) {
      continue;
    }
    const retirement = endedProviderRoute(route, availability);
    if (!retirement) {
      return undefined;
    }
    ended ??= retirement;
  }
  return ended;
}

/** The model was taken out of service, or its last configured route ended. */
export function isChatModelGone(
  modelId: string,
  availability: AgentEnvAvailability,
  user?: JwtPayloadType,
): boolean {
  return (
    isChatModelId(modelId) &&
    (isRetiredChatModel(modelId) ||
      endedChatModelRoute(modelId, availability, user) !== undefined)
  );
}
