/**
 * Which modules this installation has: the one place for setup, settings and
 * the CLI to read and write the choice. Names and texts are the keys
 * `modules.<id>` of core/installation-modules/i18n.
 *
 * The choice still lives in the settings row. It moves into the site folder
 * when `vibe gen` builds from it, behind these two functions.
 */

import "server-only";

import {
  enableModuleRequirements,
  type InstallationModuleId,
  installationModuleIds,
  moduleRequirements,
} from "../installation-modules/catalog";
import {
  readInstallationModulePolicy,
  saveModuleSelection,
} from "../installation-modules/store.server";

export interface ModuleChoice {
  id: InstallationModuleId;
  chosen: boolean;
  /** Modules this one cannot work without. */
  requires: InstallationModuleId[];
}

export interface ModuleChoices {
  modules: ModuleChoice[];
  /** Hand it back when writing: a choice made elsewhere is not overwritten. */
  revision: string | null;
  /** False where nobody can change the modules of the installation. */
  changeable: boolean;
}

export type ModuleChoiceResult =
  | { status: "saved" }
  | { status: "changed" | "locked" }
  | {
      status: "incomplete";
      /** What the choice needs in addition. Nothing is added silently. */
      missing: InstallationModuleId[];
    };

export async function readModuleChoices(): Promise<ModuleChoices> {
  const { disabled, locked, revision } = await readInstallationModulePolicy();
  return {
    modules: installationModuleIds.map((id) => ({
      id,
      chosen: !disabled.has(id),
      requires: moduleRequirements(id),
    })),
    revision,
    changeable: !locked,
  };
}

/** What `chosen` needs in addition, empty when it is complete. */
export function missingRequirements(
  chosen: readonly InstallationModuleId[],
): InstallationModuleId[] {
  return enableModuleRequirements(chosen).filter((id) => !chosen.includes(id));
}

export async function writeModuleChoice(
  chosen: readonly InstallationModuleId[],
  revision: string | null,
): Promise<ModuleChoiceResult> {
  const missing = missingRequirements(chosen);
  return missing.length > 0
    ? { status: "incomplete", missing }
    : { status: await saveModuleSelection(revision, chosen) };
}
