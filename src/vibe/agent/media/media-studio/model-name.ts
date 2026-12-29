import { allModelDefinitions } from "../../models/all-models";
import { IMAGE_UPSCALER } from "../image-upscale/models";
import { soundEffectModels } from "../sound-effects/models";
import { VOICE_CLONE_ROUTES } from "../text-to-speech/voices/clone-models";

// Include historical catalog entries and every provider route, even when a
// model is unavailable on the current instance. Catalog names are product names.
const modelNames = new Map([
  ...allModelDefinitions.flatMap((model) =>
    model.providers.map((route): [string, string] => [route.id, model.name]),
  ),
  ...[
    IMAGE_UPSCALER,
    ...Object.values(soundEffectModels),
    ...VOICE_CLONE_ROUTES,
  ].map((model): [string, string] => [model.id, model.name]),
]);

export function getMediaModelName(
  modelId: string | null | undefined,
): string | null {
  return modelId ? (modelNames.get(modelId) ?? null) : null;
}
