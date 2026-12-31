import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ModelSelectionType } from "../../skills/enum";
import { isApiProviderAvailable, type ModelDefinition } from "../models";
import type { FiltersModelSelection } from "../selection/selection";
import { onInstallationModels } from "./installation-store";
import { type DefaultModelKind, isApprovedForEverybody } from "./rules";

interface SystemPick<TId extends string> {
  kind: DefaultModelKind;
  /** The selection every reader holds. It changes in place. */
  selection:
    | {
        selectionType: typeof ModelSelectionType.MANUAL;
        manualModelId: TId;
      }
    | FiltersModelSelection;
  /** Picture models of a chat model stand in the chat catalog, not here. */
  catalog: Readonly<Partial<Record<TId, ModelDefinition>>>;
  /**
   * "default": what runs when nobody chose, so the installation's default
   * always takes its place. "skill": the pick of a built-in skill, kept while
   * everybody may use it here.
   */
  source: "default" | "skill";
}

/** Any person can be sent to this model: it runs here and has no role limit. */
export function runsForEverybody(
  modelId: string,
  model: ModelDefinition | undefined,
  availability: AgentEnvAvailability,
): boolean {
  return (
    model !== undefined &&
    model.enabled !== false &&
    isApprovedForEverybody(
      modelId,
      availability.installationModels?.approved ?? null,
    ) &&
    model.providers.some(
      ({ adminOnly, apiProvider }) =>
        adminOnly !== true && isApiProviderAvailable(apiProvider, availability),
    )
  );
}

/**
 * A pick the product ships, not one a person made. A person's pick never
 * moves to another model: it is refused by name.
 */
export function registerSystemPick<TId extends string>(
  pick: SystemPick<TId>,
): void {
  const { kind, selection, catalog, source } = pick;
  const shipped = { ...selection };
  const isId = (id: string): id is TId => Object.hasOwn(catalog, id);
  const runs = (id: string, availability: AgentEnvAvailability): boolean =>
    isId(id) && runsForEverybody(id, catalog[id], availability);
  onInstallationModels(selection, (availability) => {
    const decisions = availability.installationModels;
    const preset = decisions?.defaults[kind];
    const keepsShipped =
      source === "skill" &&
      (shipped.selectionType === ModelSelectionType.MANUAL
        ? runs(shipped.manualModelId, availability)
        : !decisions?.approved);
    if (preset !== undefined && !keepsShipped && runs(preset, availability)) {
      Object.assign(selection, {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: preset,
      });
      return;
    }
    if (shipped.selectionType !== ModelSelectionType.MANUAL) {
      Reflect.deleteProperty(selection, "manualModelId");
    }
    Object.assign(selection, shipped);
  });
}
