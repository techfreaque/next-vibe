import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getEnvAvailability } from "../../../availability/env-availability";
import type { ApiProvider } from "../../../models/models";
import { scopedTranslation as imageTranslation } from "../../image-generation/i18n";
import {
  filterImageGenModels,
  imageGenModelOptions,
} from "../../image-generation/models";
import { imageProviderFailure } from "../../image-generation/provider-failure";
import { scopedTranslation as musicTranslation } from "../../music-generation/i18n";
import {
  filterMusicGenModels,
  musicGenModelOptions,
} from "../../music-generation/models";
import { musicProviderFailure } from "../../music-generation/provider-failure";
import { lessFilteredModelNames } from "../../shared/media-generation";
import { scopedTranslation as videoTranslation } from "../../video-generation/i18n";
import {
  filterVideoGenModels,
  videoGenModelOptions,
} from "../../video-generation/models";
import { videoProviderFailure } from "../../video-generation/provider-failure";
import { scopedTranslation } from "../i18n";
import type { MediaJobKind, RetrievedJob } from "./retrieve";

/**
 * What the caller reads when a job failed after its hand-over: the same answer
 * as in the live call, with the provider's reason. A bare "failed" made the
 * model send the same request again and left the error row without a cause.
 */
export async function recoveredJobFailure({
  kind,
  modelId,
  apiProvider,
  answer,
  user,
  locale,
  logger,
}: {
  kind: MediaJobKind;
  modelId: string;
  apiProvider: ApiProvider;
  answer: RetrievedJob | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<ErrorResponseType> {
  // The job state in front of the provider's words repeats our own sentence.
  const detail =
    answer?.state === "failed"
      ? answer.detail.replace(/^failed:\s*/iu, "")
      : "";
  if (detail && kind !== "sound") {
    const availability = await getEnvAvailability();
    const evidence = {
      model: modelId,
      apiProvider,
      afterHandOver: true as const,
    };
    const alternatives = (
      options: Parameters<typeof lessFilteredModelNames>[0],
      pool: Parameters<typeof lessFilteredModelNames>[0],
    ): string => {
      const refused = options.find(({ id }) => id === modelId);
      return refused ? lessFilteredModelNames(pool, refused) : "";
    };
    switch (kind) {
      case "video":
        return videoProviderFailure(
          detail,
          videoTranslation.scopedT(locale).t,
          logger,
          evidence,
          alternatives(
            videoGenModelOptions,
            filterVideoGenModels(null, user, availability),
          ),
        );
      case "image":
        return imageProviderFailure(
          detail,
          imageTranslation.scopedT(locale).t,
          logger,
          evidence,
          alternatives(
            imageGenModelOptions,
            filterImageGenModels(null, user, availability),
          ),
        );
      case "music":
        return musicProviderFailure(
          {
            message: detail,
            errorKey: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
            providerLogged: true,
          },
          musicTranslation.scopedT(locale).t,
          logger,
          evidence,
          alternatives(
            musicGenModelOptions,
            filterMusicGenModels(null, user, availability),
          ),
        );
    }
  }
  return withRouteFailureSource(
    fail({
      message: scopedTranslation.scopedT(locale).t("failed"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    "handler-result",
    "media-job-failed-after-hand-over",
    { kind, model: modelId, apiProvider, state: answer?.state ?? null },
  );
}
