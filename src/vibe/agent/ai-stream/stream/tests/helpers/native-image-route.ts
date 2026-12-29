/**
 * Native-image servability for the route suites.
 *
 * The suites' native-image steps (T11, T11e and the native half of F1) run on
 * the model the quality-tester `native-image` variant pins. They can only run
 * where that model has a SERVABLE route: the same check model resolution uses
 * (`chatModelOptionsPool` filtered by `isModelProviderAvailable` against the
 * live `getEnvAvailability()`, admin-only routes only for admins). Where no
 * route is servable (e.g. a dev instance without an unbottled upstream while
 * the model is unbottled-only) resolution falls back to another model, so the
 * steps would test the wrong model. They are skipped with this reason instead,
 * never passed silently.
 */

import "server-only";

import { getEnvAvailability } from "../../../../availability/env-availability";
import {
  apiProviderDisplayNames,
  isModelProviderAvailable,
} from "../../../../models/models";
import { qualityTesterSkill } from "../../../../skills/default-skills/quality-tester/skill";
import { type ChatModelId, chatModelOptionsPool } from "../../../models";

export interface NativeImageRouteCheck {
  /** The chat model the native-image variant pins (null: variant not manual). */
  modelId: ChatModelId | null;
  /** Provider names of every catalog route of that model. */
  catalogProviders: string[];
  /** Servable routes on this instance: non-admin ones and admin-only ones. */
  servableForAnyone: number;
  servableAdminOnly: number;
}

/**
 * Read the variant's pinned model and count its servable routes on this
 * instance. Async because availability includes live connection state.
 */
export async function checkNativeImageRoute(): Promise<NativeImageRouteCheck> {
  const variant = qualityTesterSkill.variants.find(
    (v) => v.id === "native-image",
  );
  const selection = variant?.modelSelection;
  const modelId =
    selection && "manualModelId" in selection && selection.manualModelId
      ? selection.manualModelId
      : null;
  if (!modelId) {
    return {
      modelId: null,
      catalogProviders: [],
      servableForAnyone: 0,
      servableAdminOnly: 0,
    };
  }
  const availability = await getEnvAvailability();
  const routes = chatModelOptionsPool.filter((o) => o.id === modelId);
  const servable = routes.filter((o) =>
    isModelProviderAvailable(o, availability),
  );
  return {
    modelId,
    catalogProviders: [
      ...new Set(routes.map((o) => apiProviderDisplayNames[o.apiProvider])),
    ],
    servableForAnyone: servable.filter((o) => o.adminOnly !== true).length,
    servableAdminOnly: servable.filter((o) => o.adminOnly === true).length,
  };
}

/**
 * The skip reason when the pinned native-image model has no servable route
 * for this user kind, or null when it can run. A variant that pins no manual
 * model is never skipped here (its own assertions report that).
 */
export function nativeImageSkipReason(
  check: NativeImageRouteCheck,
  isAdmin: boolean,
): string | null {
  if (!check.modelId) {
    return null;
  }
  const servable =
    check.servableForAnyone + (isAdmin ? check.servableAdminOnly : 0);
  if (servable > 0) {
    return null;
  }
  const routes =
    check.catalogProviders.length > 0
      ? `only ${check.catalogProviders.join(", ")}`
      : "no catalog route";
  return `${check.modelId} has no servable route on this instance (${routes})`;
}
