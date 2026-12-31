import "server-only";

import { eq } from "drizzle-orm";

import { SITE_MODULES } from "@/generated/site/pages";

import { db } from "../../database";
import { publishInstallationToolsChange } from "../../help-tool/list-invalidation";
import type { EndpointLogger } from "../../logger/types";
import { parseError } from "../utils/parse-error";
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

/** The modules in this build. An administrator can only switch these off. */
export function siteModuleIds(): InstallationModuleId[] {
  return installationModuleIds.filter((id) => SITE_MODULES.includes(id));
}

const foreignModuleIds = (): InstallationModuleId[] =>
  installationModuleIds.filter((id) => !SITE_MODULES.includes(id));

/** Read once at each discovery or execution boundary. Nodes share the row. */
export async function readInstallationModulePolicy(
  reader: Pick<typeof db, "select"> = db,
): Promise<InstallationModulePolicy> {
  const locked = usesHostedModulePolicy();
  const foreign = foreignModuleIds();
  if (locked) {
    return { revision: null, disabled: new Set(foreign), locked };
  }
  const [settings] = await reader.select().from(installationModuleSettings);
  return {
    revision: settings?.revision ?? null,
    disabled: new Set([
      ...foreign,
      ...(settings?.disabled.filter(isInstallationModuleId) ?? []),
    ]),
    locked,
  };
}

export async function isModuleOn(
  id: InstallationModuleId,
  reader?: Pick<typeof db, "select">,
): Promise<boolean> {
  return !(await readInstallationModulePolicy(reader)).disabled.has(id);
}

/** False on an installation that only its own accounts use. */
export function isWebsiteOn(): Promise<boolean> {
  return isModuleOn("website");
}

/** False where people ask an administrator for more instead of buying. */
export function isCreditSalesOn(
  reader?: Pick<typeof db, "select">,
): Promise<boolean> {
  return isModuleOn("creditSales", reader);
}

/**
 * What screens leave out. The server refuses closed modules by itself, so a
 * page still opens when this cannot be read.
 */
export async function readDisabledModulesForScreens(
  logger: EndpointLogger,
): Promise<InstallationModuleId[]> {
  try {
    return [...(await readInstallationModulePolicy()).disabled];
  } catch (error) {
    logger.error("Could not read which modules are off", parseError(error));
    return [];
  }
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
  // Sites can share this row: a choice made here says nothing about theirs.
  const ownIds = siteModuleIds();
  const switchedOff = ownIds.filter((id) => !selected.has(id));
  if (revision === null) {
    const inserted = await db
      .insert(installationModuleSettings)
      .values({ disabled: switchedOff })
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
        ...current.disabled.filter((id) => !ownIds.some((own) => own === id)),
        ...switchedOff,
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
