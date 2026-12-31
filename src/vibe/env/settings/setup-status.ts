/** First-run status for /setup and redirects into it. */
import "server-only";

import { identityEnv } from "../../identity/env";
import { FirstAdminRepository } from "../../identity/first-admin";
import { getSetupPhase } from "../../identity/setup-state";
import { SystemSettingsRepository } from "./repository";

export interface SetupStatus {
  /** Nobody owns the installation yet. The accounts decide, not the settings. */
  firstRun: boolean;
  /** It ran before with the shipped password: only the account is missing. */
  alreadySetUp: boolean;
  pending: boolean;
  complete: boolean;
  writable: boolean;
}

export class SetupStatusRepository {
  static isPending(): boolean {
    const phase = getSetupPhase(identityEnv);
    return phase === "first-run" || phase === "in-progress";
  }

  static async getStatus(): Promise<SetupStatus> {
    const phase = getSetupPhase(identityEnv);
    const firstRun = await FirstAdminRepository.isOpen();
    const pending = firstRun || SetupStatusRepository.isPending();
    return {
      firstRun,
      alreadySetUp: !SetupStatusRepository.isPending(),
      pending,
      complete: phase === "complete",
      writable: pending && (await SystemSettingsRepository.checkWritable()),
    };
  }

  static async shouldRedirectToSetup(isAdmin: boolean): Promise<boolean> {
    if (
      !SetupStatusRepository.isPending() ||
      !(isAdmin || (await FirstAdminRepository.isOpen()))
    ) {
      return false;
    }
    return SystemSettingsRepository.checkWritable();
  }
}
