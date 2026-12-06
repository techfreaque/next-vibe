import "server-only";

import { getEnvAvailability } from "next-vibe/agent/env-availability";
import {
  getImageGenModelById,
  ImageGenModelId,
  imageGenModelOptions,
} from "next-vibe/agent/image-generation/models";
import type { CommercialUseInfo } from "next-vibe/agent/models/commercial-use/enum";
import { ModelUtility } from "next-vibe/agent/models/enum";
import {
  getModelPrice,
  type ModelOptionBase,
} from "next-vibe/agent/models/models";
import { musicGenModelOptions } from "next-vibe/agent/music-generation/models";
import { IntelligenceLevel } from "next-vibe/agent/skills/enum";
import { sttModelOptions } from "next-vibe/agent/speech-to-text/models";
import { ttsModelOptions } from "next-vibe/agent/text-to-speech/models";
import {
  videoGenModelOptions,
  videoGenModelRequiresImage,
} from "next-vibe/agent/video-generation/models";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { listMediaFacts } from "@/_pages/models/_shared/model-media-facts";
import { MODEL_CHANGELOG_EVENTS } from "@/generated/model-changelog";
import {
  listUserMediaModels,
  resolveV1SpeechVoice,
  resolveV1TranscriptionModel,
} from "@/v1/shared/media-models";

import type { CreateKind } from "./create-kinds";
import type { StudioModel } from "./studio-types";

type MediaOption = Pick<
  ModelOptionBase,
  "icon" | "provider" | "intelligence" | "utilities" | "commercialUse"
>;

let optionsById: Map<string, MediaOption> | undefined;
let addedById: Map<string, string> | undefined;

/** First catalog entry per media model id (model-level facts are shared). */
function optionFor(id: string): MediaOption | undefined {
  if (optionsById === undefined) {
    optionsById = new Map();
    for (const option of [
      ...imageGenModelOptions,
      ...videoGenModelOptions,
      ...musicGenModelOptions,
      ...ttsModelOptions,
      ...sttModelOptions,
    ]) {
      if (!optionsById.has(option.id)) {
        optionsById.set(option.id, option);
      }
    }
  }
  return optionsById.get(id);
}

/** Commercial-use status of the first entry that carries one. */
function commercialUseFor(id: string): CommercialUseInfo | undefined {
  return [
    ...imageGenModelOptions,
    ...videoGenModelOptions,
    ...musicGenModelOptions,
    ...ttsModelOptions,
    ...sttModelOptions,
  ].find((option) => option.id === id && option.commercialUse)?.commercialUse;
}

/** Date each model first joined the catalog, from the generated changelog. */
function addedAtFor(id: string): string | null {
  if (addedById === undefined) {
    addedById = new Map();
    // Newest first: the last "added" seen is the first time it joined
    for (const event of MODEL_CHANGELOG_EVENTS) {
      if (event.type === "added") {
        addedById.set(event.modelId, event.date);
      }
    }
  }
  return addedById.get(id) ?? null;
}

export async function studioModelLists(
  user: JwtPayloadType,
  kinds: readonly CreateKind[],
): Promise<Map<CreateKind, StudioModel[]>> {
  const availability = await getEnvAvailability();
  const detailPaths = new Map<string, string>(
    listMediaFacts(availability).map(({ modelId, slug }) => [
      modelId,
      `/models/${slug}`,
    ]),
  );
  const modelsByKind = new Map<CreateKind, Map<string, StudioModel>>(
    kinds.map((kind) => [kind, new Map()]),
  );
  for (const entry of listUserMediaModels(user, availability)) {
    // Embeddings are API-only: the studio has no page for them.
    if (entry.modality === "embedding") {
      continue;
    }
    const kind =
      entry.modality === "transcription" ? "transcribe" : entry.modality;
    const models = modelsByKind.get(kind);
    if (models === undefined || models.has(entry.id)) {
      continue;
    }
    const option = optionFor(entry.id);
    const isTokenPriced =
      kind === "image" && entry.pricing.credits_per_image === null;
    const id = isTokenPriced
      ? Object.values(ImageGenModelId).find((value) => value === entry.id)
      : undefined;
    const image = id && getImageGenModelById(id);
    const rate =
      Object.values(entry.pricing)[0] ?? (image ? getModelPrice(image) : 0);
    const speech =
      kind === "speech"
        ? resolveV1SpeechVoice(entry.id, undefined, user, availability)
        : undefined;
    const stt =
      kind === "transcribe"
        ? resolveV1TranscriptionModel(entry.id, user, availability)
        : undefined;
    models.set(entry.id, {
      id: entry.id,
      name: entry.name,
      detailPath: detailPaths.get(entry.id) ?? null,
      content: entry.content,
      rate,
      isTokenPriced,
      requiresImage:
        (entry.inputs.includes("image") && !entry.inputs.includes("text")) ||
        (kind === "video" && videoGenModelRequiresImage(entry.id)),
      providerRate:
        speech?.creditCostPerCharacter ?? stt?.creditCostPerSecond ?? 0,
      providerApi: speech?.apiProvider ?? stt?.apiProvider ?? null,
      commercialUse: commercialUseFor(entry.id),
      icon: option?.icon ?? "sparkles",
      provider: option?.provider ?? entry.ownedBy,
      intelligence: option?.intelligence ?? IntelligenceLevel.SMART,
      fast: option?.utilities.includes(ModelUtility.FAST) ?? false,
      addedAt: addedAtFor(entry.id),
    });
  }
  return new Map(
    [...modelsByKind].map(([kind, models]) => [
      kind,
      [...models.values()].toSorted(
        (a, b) => a.rate - b.rate || a.name.localeCompare(b.name),
      ),
    ]),
  );
}

export async function studioModels(
  user: JwtPayloadType,
  kind: CreateKind,
): Promise<StudioModel[]> {
  return (await studioModelLists(user, [kind])).get(kind) ?? [];
}
