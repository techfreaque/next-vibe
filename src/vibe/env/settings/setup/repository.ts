import "server-only";

import { cookies } from "next-vibe/ui/lib/headers";

import { coreEnv } from "../../../core/env";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { AuthRepository } from "../../../identity/auth/repository";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { DEFAULT_ADMIN_EMAIL } from "../../../identity/default-admin-password";
import { identityEnv } from "../../../identity/env";
import { UserRole } from "../../../identity/roles/enum";
import {
  canUseSetupBootstrap,
  isInstallerManagedLocalCopy,
  SETUP_STEP_COOKIE,
} from "../../../identity/setup-state";
import type { EndpointLogger } from "../../../logger/types";
import { Platform } from "../../../platforms/platforms";
import { InstallerRepository } from "../../installer/repository";
import { PROVIDER_KEYS } from "../../providers/catalog";
import { scopedTranslation as settingsTranslation } from "../i18n";
import { SystemSettingsRepository } from "../repository";
import { type SetupStatus, SetupStatusRepository } from "../setup-status";
import type { SetupGetResponseOutput } from "./definition";
import type { SetupPageT } from "./i18n";
import { resolveSetupView } from "./view";

export class SetupRepository {
  static async getSetupPage(
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: SetupPageT,
  ): Promise<
    ResponseType<{ user: JwtPayloadType; initialData: SetupGetResponseOutput }>
  > {
    const status = await SetupStatusRepository.getStatus();
    if (!status.pending && !status.complete) {
      return fail({
        message: t("readOnly.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const user = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
      { platform: Platform.NEXT_PAGE, locale },
      logger,
    );
    const result = await this.getSetup(user, locale, logger, t, status);
    return result.success
      ? success({ user, initialData: result.data })
      : result;
  }

  static async getSetup(
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: SetupPageT,
    knownStatus?: SetupStatus,
  ): Promise<ResponseType<SetupGetResponseOutput>> {
    const status = knownStatus ?? (await SetupStatusRepository.getStatus());
    // In-process callers have no browser request, and the platform may reject synchronously.
    const cookieStore = await Promise.resolve()
      .then(() => cookies())
      .catch(() => undefined);
    const stepCookie = cookieStore?.get(SETUP_STEP_COOKIE)?.value ?? null;
    const view = resolveSetupView({
      status,
      user,
      stepCookie,
      installerManaged: isInstallerManagedLocalCopy({
        nodeEnv: coreEnv.NODE_ENV,
        vibeMode: coreEnv.NEXT_PUBLIC_VIBE_MODE,
        setupState: identityEnv.VIBE_SETUP_STATE,
        devQuickLogin: identityEnv.VIBE_DEV_QUICK_LOGIN,
      }),
    });
    if (!view) {
      return fail({
        message: t("readOnly.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const showInstaller =
      status.pending &&
      stepCookie === null &&
      (await InstallerRepository.isLocalInstallerAllowed());
    const { VIBE_ADMIN_USER_EMAIL: email, VIBE_ADMIN_USER_PASSWORD: password } =
      identityEnv;
    const bootstrap =
      view.kind === "welcome" &&
      status.writable &&
      canUseSetupBootstrap(identityEnv, email, password)
        ? { email, password }
        : null;
    const summary =
      view.kind === "wizard" && view.step === "done"
        ? await this.getSummary(locale, logger)
        : null;

    return success({
      step: showInstaller
        ? "installer"
        : view.kind === "welcome"
          ? "welcome"
          : view.step,
      writable: status.writable,
      bootstrap,
      summary,
    });
  }

  private static async getSummary(
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<SetupGetResponseOutput["summary"]> {
    const { t } = settingsTranslation.scopedT(locale);
    const result = await SystemSettingsRepository.getSettings(logger, t);
    if (!result.success) {
      return null;
    }
    const settings = new Map(
      result.data.modules
        .flatMap((module) => module.settings)
        .map((setting) => [setting.key, setting]),
    );
    const email = identityEnv.VIBE_ADMIN_USER_EMAIL;
    return {
      email: email === DEFAULT_ADMIN_EMAIL ? "" : email,
      hasKeys: PROVIDER_KEYS.some(
        (key) => settings.get(key.envKey)?.isConfigured,
      ),
      claudeCode: settings.get("CLAUDE_CODE_ENABLED")?.value === "true",
    };
  }
}
