import type { OwnModel } from "../models/access/rules";
import { ApiProvider, calculateCreditCost } from "../models/models";
import {
  type chatModelDefinitions,
  EMPTY_OWN_MODEL,
  type OwnModelPlace,
} from "./models-definitions";

/** The catalog entry of a model on a server the installation connected. */
export function ownModelDefinition(
  place: OwnModelPlace,
  model: OwnModel,
): (typeof chatModelDefinitions)[OwnModelPlace] {
  return {
    ...EMPTY_OWN_MODEL,
    name: model.name,
    contextWindow: model.contextWindow,
    inputs: model.readsImages ? ["text", "image"] : ["text"],
    supportsTools: model.usesTools,
    features: { ...EMPTY_OWN_MODEL.features, toolCalling: model.usesTools },
    enabled: !model.removed,
    providers: [
      {
        id: place,
        apiProvider: ApiProvider.OWN_SERVER,
        // Two servers may use the same name, so the request looks it up.
        providerModel: place,
        creditCost: calculateCreditCost,
        inputTokenCost: model.inputCost,
        outputTokenCost: model.outputCost,
      },
    ],
  };
}
