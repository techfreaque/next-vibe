import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { getEnvAvailability } from "../../../availability/env-availability";
import { scopedTranslation as imageTranslation } from "../../image-generation/i18n";
import {
  filterImageGenModels,
  imageGenModelOptions,
} from "../../image-generation/models";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../../image-generation/provider-error";
import { scopedTranslation as musicTranslation } from "../../music-generation/i18n";
import {
  filterMusicGenModels,
  musicGenModelOptions,
} from "../../music-generation/models";
import { lessFilteredModelNames } from "../../shared/media-generation";
import { scopedTranslation as videoTranslation } from "../../video-generation/i18n";
import {
  filterVideoGenModels,
  videoGenModelOptions,
} from "../../video-generation/models";
import { scopedTranslation } from "../i18n";
import type { MediaJobKind, RetrievedJob } from "./retrieve";

/**
 * What the caller reads when a job failed after its hand-over: a refusal says
 * so and names models, like in the live call. A bare "failed" made the model
 * send the refused request again.
 */
export async function recoveredJobFailure({
  kind,
  modelId,
  answer,
  user,
  locale,
}: {
  kind: MediaJobKind;
  modelId: string;
  answer: RetrievedJob | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
}): Promise<ErrorResponseType> {
  const detail = answer?.state === "failed" ? answer.detail : null;
  if (
    detail !== null &&
    kind !== "sound" &&
    classifyImageProviderError(detail) ===
      ImageProviderFailureKind.CONTENT_POLICY
  ) {
    const availability = await getEnvAvailability();
    const alternatives = (
      options: Parameters<typeof lessFilteredModelNames>[0],
      pool: Parameters<typeof lessFilteredModelNames>[0],
    ): string => {
      const refused = options.find(({ id }) => id === modelId);
      return refused ? lessFilteredModelNames(pool, refused) : "";
    };
    // The texts end the sentence themselves.
    const error = detail.replace(/[.\s]+$/u, "");
    const errorType = ErrorResponseTypes.BAD_REQUEST;
    switch (kind) {
      case "video": {
        const { t } = videoTranslation.scopedT(locale);
        const models = alternatives(
          videoGenModelOptions,
          filterVideoGenModels(null, user, availability),
        );
        return fail({
          message: models
            ? t("post.errors.contentRejected", { error, models })
            : t("post.errors.contentRejectedNoAlternative", { error }),
          errorType,
        });
      }
      case "image": {
        const { t } = imageTranslation.scopedT(locale);
        const models = alternatives(
          imageGenModelOptions,
          filterImageGenModels(null, user, availability),
        );
        return fail({
          message: models
            ? t("post.errors.contentRejected", { error, models })
            : t("post.errors.contentRejectedNoAlternative", { error }),
          errorType,
        });
      }
      case "music": {
        const { t } = musicTranslation.scopedT(locale);
        const models = alternatives(
          musicGenModelOptions,
          filterMusicGenModels(null, user, availability),
        );
        return fail({
          message: models
            ? t("post.errors.contentRejected", { error, models })
            : t("post.errors.contentRejectedNoAlternative", { error }),
          errorType,
        });
      }
    }
  }
  return fail({
    message: scopedTranslation.scopedT(locale).t("failed"),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}
