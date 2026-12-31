import "server-only";

import { identityEnv } from "../../identity/env";
import { getSetupPhase } from "../../identity/setup-state";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../route/response.schema";
import { planModuleChange } from "./catalog";
import type endpoints from "./definition";
import type { scopedTranslation } from "./i18n";
import {
  type InstallationModulePolicy,
  readInstallationModulePolicy,
  readSetupModules,
  saveModuleSelection,
  siteModuleIds,
} from "./store.server";

type ModuleT = ReturnType<typeof scopedTranslation.scopedT>["t"];

async function settingsResponse(
  policy: InstallationModulePolicy,
): Promise<typeof endpoints.GET.types.ResponseOutput> {
  const available = siteModuleIds();
  return {
    available,
    enabled: available.filter((id) => !policy.disabled.has(id)),
    setupSelection: await readSetupModules(policy),
    revision: policy.revision ?? "initial",
    locked: policy.locked,
  };
}

export class InstallationModulesRepository {
  static async getSettings(): Promise<
    ResponseType<typeof endpoints.GET.types.ResponseOutput>
  > {
    return success(
      await settingsResponse(await readInstallationModulePolicy()),
    );
  }

  static async saveSetup(
    data: typeof endpoints.POST.types.RequestOutput,
    t: ModuleT,
  ): Promise<ResponseType<typeof endpoints.POST.types.ResponseOutput>> {
    if (getSetupPhase(identityEnv) !== "in-progress") {
      return fail({
        message: t("unavailable"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const selection =
      data.selection ??
      (await readSetupModules(await readInstallationModulePolicy()));
    const result = await saveModuleSelection(
      data.expectedRevision === "initial" ? null : data.expectedRevision,
      selection,
    );
    if (result === "changed") {
      return fail({
        message: t("changed"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    return success(
      await settingsResponse(await readInstallationModulePolicy()),
    );
  }

  static async change(
    data: typeof endpoints.PATCH.types.RequestOutput,
    t: ModuleT,
  ): Promise<ResponseType<typeof endpoints.PATCH.types.ResponseOutput>> {
    const current = await settingsResponse(
      await readInstallationModulePolicy(),
    );
    if (current.locked) {
      return fail({
        message: t("locked"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const plan = planModuleChange(current.enabled, data.moduleId, data.enable);
    if (!data.apply) {
      return success({ ...current, ...plan, applied: false });
    }
    if (data.expectedRevision !== current.revision) {
      return fail({
        message: t("changed"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const saved = await saveModuleSelection(
      current.revision === "initial" ? null : current.revision,
      plan.enabled,
    );
    if (saved !== "saved") {
      return fail({
        message: t(saved === "locked" ? "locked" : "changed"),
        errorType:
          saved === "locked"
            ? ErrorResponseTypes.FORBIDDEN
            : ErrorResponseTypes.CONFLICT,
      });
    }
    return success({
      ...(await settingsResponse(await readInstallationModulePolicy())),
      affected: plan.affected,
      applied: true,
    });
  }
}
