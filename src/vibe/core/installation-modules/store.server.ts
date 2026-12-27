import "server-only";

import { eq } from "drizzle-orm";

import { db } from "../../database";
import { publishInstallationToolsChange } from "../../help-tool/list-invalidation";
import {
  enableModuleRequirements,
  type InstallationModuleId,
  installationModuleIds,
  isInstallationModuleId,
  setupModuleIds,
} from "./catalog";
import { installationModuleSettings } from "./db";
import { usesHostedModulePolicy } from "./hosted";

export interface InstallationModulePolicy {
  revision: string | null;
  disabled: ReadonlySet<InstallationModuleId>;
  locked: boolean;
}

/** Read once at each discovery or execution boundary. Nodes share the row. */
export async function readInstallationModulePolicy(): Promise<InstallationModulePolicy> {
  const locked = usesHostedModulePolicy();
  if (locked) {
    return { revision: null, disabled: new Set(), locked };
  }
  const [settings] = await db.select().from(installationModuleSettings);
  return {
    revision: settings?.revision ?? null,
    disabled: new Set(settings?.disabled.filter(isInstallationModuleId)),
    locked,
  };
}

/**
 * Compare against the revision shown in the confirmation. An administrator
 * who loses a race must review the new dependent-module list before saving.
 */
export async function saveModuleSelection(
  revision: string | null,
  enabled: readonly InstallationModuleId[],
): Promise<"saved" | "changed" | "locked"> {
  if (usesHostedModulePolicy()) {
    return "locked";
  }
  const selected = new Set(enableModuleRequirements(enabled));
  if (revision === null) {
    const inserted = await db
      .insert(installationModuleSettings)
      .values({
        disabled: installationModuleIds.filter((id) => !selected.has(id)),
      })
      .onConflictDoNothing()
      .returning({ revision: installationModuleSettings.revision });
    if (inserted.length === 1) {
      publishInstallationToolsChange();
      return "saved";
    }
    return "changed";
  }

  const [current] = await db
    .select({ disabled: installationModuleSettings.disabled })
    .from(installationModuleSettings)
    .where(eq(installationModuleSettings.revision, revision));
  if (!current) {
    return "changed";
  }
  const updated = await db
    .update(installationModuleSettings)
    .set({
      disabled: [
        ...current.disabled.filter((id) => !isInstallationModuleId(id)),
        ...installationModuleIds.filter((id) => !selected.has(id)),
      ],
      revision: crypto.randomUUID(),
    })
    .where(eq(installationModuleSettings.revision, revision))
    .returning({ revision: installationModuleSettings.revision });
  if (updated.length === 1) {
    publishInstallationToolsChange();
    return "saved";
  }
  return "changed";
}

/** Setup only supplies defaults when settings have not already been saved. */
export async function initializeSetupModules(
  enabled: readonly InstallationModuleId[] = setupModuleIds,
): Promise<void> {
  await saveModuleSelection(null, enabled);
}
