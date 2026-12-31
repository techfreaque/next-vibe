import {
  type InstallationModuleId,
  planModuleChange,
} from "../../core/installation-modules/catalog";
import type { AppCard, AppsResponse } from "./definition";

/** What else goes on or off for everyone together with these modules. */
export function alsoSwitched(
  { apps, modules }: AppsResponse,
  ids: readonly InstallationModuleId[],
  enable: boolean,
  known: readonly string[],
): AppCard[] {
  let enabled = modules?.enabled ?? [];
  const affected = new Set(ids);
  for (const id of ids) {
    const plan = planModuleChange(enabled, id, enable);
    ({ enabled } = plan);
    for (const other of plan.affected) {
      affected.add(other);
    }
  }
  return apps.filter(
    ({ key, module, state }) =>
      module !== undefined &&
      affected.has(module) &&
      !known.includes(key) &&
      (state === "off") === enable,
  );
}

/** Modules that have to be switched on before these apps can be used. */
export function closedModules(
  cards: readonly AppCard[],
): InstallationModuleId[] {
  return [
    ...new Set(
      cards.flatMap(({ module, state }) =>
        state === "off" && module ? [module] : [],
      ),
    ),
  ];
}
