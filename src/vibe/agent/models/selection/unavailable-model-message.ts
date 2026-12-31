import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { z } from "zod";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { agentAvailabilityStore } from "../../availability/env-availability-state";
import { isModelApproved } from "../access/rules";
import { scopedTranslation } from "../i18n";
import {
  apiProviderDisplayNames,
  isApiProviderAvailable,
  isLegacyModel,
  isModelProviderAvailable,
  type ModelDefinition,
  type ModelOptionBase,
  servableModelNames,
} from "../models";
import type { ModelRetirement } from "./requested-model";

type ModelsT = ReturnType<typeof scopedTranslation.scopedT>["t"];

export function retiredModelMessage(
  locale: CountryLanguage,
  retirement: ModelRetirement,
): TranslatedKeyType {
  return scopedTranslation.scopedT(locale).t("retiredModel", { ...retirement });
}

function alternatives(t: ModelsT, models: string): TranslatedKeyType {
  return models
    ? t("unavailableModel.pick", { models })
    : t("unavailableModel.none");
}

/** Refuses a media request that names no model, with the ones that run here. */
export function noModelChosenMessage(
  locale: CountryLanguage,
  offered: Parameters<typeof servableModelNames>[0],
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  const models = servableModelNames(offered);
  return models
    ? t("unavailableModel.notChosen", {
        next: t("unavailableModel.pick", { models }),
      })
    : t("unavailableModel.nothingOffered");
}

/** Why a known model cannot run here, for the person who can change it. */
function adminReason(
  t: ModelsT,
  model: Pick<
    Parameters<typeof unavailableModelMessage>[0]["model"],
    "enabled" | "providers"
  >,
  availability: AgentEnvAvailability,
): TranslatedKeyType {
  if (model.enabled === false) {
    return t("unavailableModel.switchedOff");
  }
  const missing = new Set(
    model.providers
      .filter(
        ({ apiProvider }) => !isApiProviderAvailable(apiProvider, availability),
      )
      .map(({ apiProvider }) => apiProviderDisplayNames[apiProvider]),
  );
  return missing.size > 0
    ? t("unavailableModel.providersMissing", {
        providers: [...missing].join(", "),
      })
    : t("unavailableModel.providersDown");
}

/**
 * Refuses a known media model or voice that cannot run here, by name and with
 * the ones that can. The request never moves to one of them on its own.
 */
export function unavailableModelMessage(params: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  modelId: string;
  model: Pick<ModelDefinition, "name" | "enabled"> & {
    providers: readonly Pick<
      ModelDefinition["providers"][number],
      "apiProvider"
    >[];
  };
  /** What this user can run here instead. */
  offered: Parameters<typeof servableModelNames>[0];
  availability: AgentEnvAvailability;
}): TranslatedKeyType {
  const { locale, user, modelId, model, offered, availability } = params;
  const { t } = scopedTranslation.scopedT(locale);
  const approved = isModelApproved(
    modelId,
    availability.installationModels,
    user,
  );
  const message = t(
    approved ? "unavailableModel.notOffered" : "unavailableModel.notApproved",
    {
      model: model.name,
      next: alternatives(t, servableModelNames(offered, modelId)),
    },
  );
  return !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN)
    ? t("unavailableModel.forAdmin", {
        message,
        reason: approved
          ? adminReason(t, model, availability)
          : t("unavailableModel.approveIt"),
      })
    : message;
}

/** A submitted id is repeated only when it looks like one, never free text. */
const MODEL_ID_PATTERN = /^[\w.:/-]{1,80}$/;
const LISTED_IDS = 8;

/**
 * `requestErrorMap` of a media tool: an id that does not exist is refused with
 * ids that do run here, instead of the whole option list.
 */
export function unknownModelErrorMap(
  field: string,
  options: readonly ModelOptionBase[],
): (locale: CountryLanguage) => z.core.$ZodErrorMap {
  return (locale) => (issue) => {
    if (issue.code !== "invalid_value" || issue.path?.[0] !== field) {
      return undefined;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const { availability } = agentAvailabilityStore.getState();
    const ids = new Set(
      options
        .filter(
          (option) =>
            !option.adminOnly &&
            !isLegacyModel(option) &&
            availability !== null &&
            isModelProviderAvailable(option, availability),
        )
        .map(({ id }) => id),
    );
    const next = alternatives(t, [...ids].slice(0, LISTED_IDS).join(", "));
    const requested = issue.input;
    return typeof requested === "string" && MODEL_ID_PATTERN.test(requested)
      ? t("unavailableModel.unknown", { model: requested, next })
      : t("unavailableModel.unknownUnnamed", { next });
  };
}
