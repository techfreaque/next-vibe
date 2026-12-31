import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { getEnvAvailability } from "../../availability/env-availability";
import type { ApiProvider } from "../models";
import { unavailableModelMessage } from "../selection/unavailable-model-message";
import { isModelApproved } from "./rules";

/**
 * The refusal of a model outside the shared catalogs (sound effects, upscalers,
 * cloned voices) that is not approved for this person, or null when it may run.
 */
export async function refuseUnapprovedModel(params: {
  model: { id: string; name: string; apiProvider: ApiProvider };
  /** The models of the same job. The approved ones are named. */
  alternatives?: readonly { id: string; name: string }[];
  user: JwtPayloadType;
  locale: CountryLanguage;
}): Promise<ErrorResponseType | null> {
  const { model, alternatives = [], user, locale } = params;
  const availability = await getEnvAvailability();
  const approved = ({ id }: { id: string }): boolean =>
    isModelApproved(id, availability.installationModels, user);
  return approved(model)
    ? null
    : fail({
        message: unavailableModelMessage({
          locale,
          user,
          modelId: model.id,
          model: { name: model.name, providers: [model] },
          offered: alternatives
            .filter(approved)
            .map(({ id, name }) => ({ id, name, utilities: [] })),
          availability,
        }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
}
