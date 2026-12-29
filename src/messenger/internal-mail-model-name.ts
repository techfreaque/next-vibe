import { getMediaModelName } from "next-vibe/agent/media/media-studio/model-name";
import { allModelDefinitions } from "next-vibe/agent/models/all-models";

const modelNames = new Map<string, string>();
for (const model of allModelDefinitions) {
  const keys = [
    model.catalogModelId,
    ...model.providers.flatMap(({ id, providerModel }) => [id, providerModel]),
  ];
  for (const key of keys) {
    if (key && !modelNames.has(key)) {
      modelNames.set(key, model.name);
    }
  }
}

export function getInternalMailModelName(id: string): string | undefined {
  return modelNames.get(id) ?? getMediaModelName(id) ?? undefined;
}
