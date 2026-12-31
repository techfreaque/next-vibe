import "server-only";

import { cookies } from "next-vibe/ui/lib/headers";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS } from "@/env/constants";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { AuthRepository } from "../../../identity/auth/repository";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { DEFAULT_ADMIN_EMAIL } from "../../../identity/default-admin-password";
import { identityEnv } from "../../../identity/env";
import { LeadAuthRepository } from "../../../identity/lead/device-auth";
import { UserPermissionRole, UserRole } from "../../../identity/roles/enum";
import { loginSessionKind } from "../../../identity/session/issuance";
import { SessionRepository } from "../../../identity/session/repository";
import {
  checkSetupCode,
  endSetupCode,
  hasSetupCode,
} from "../../../identity/setup-code";
import { SETUP_STEP_COOKIE } from "../../../identity/setup-state";
import { UserDetailLevel } from "../../../identity/user/enum";
import { UserRepository } from "../../../identity/user/repository";
import type { EndpointLogger } from "../../../logger/types";
import { Platform } from "../../../platforms/platforms";
import { InstallerRepository } from "../../installer/repository";
import { PROVIDER_KEYS } from "../../providers/catalog";
import { scopedTranslation as settingsTranslation } from "../i18n";
import { SystemSettingsRepository } from "../repository";
import { type SetupStatus, SetupStatusRepository } from "../setup-status";
import { announceSetupCode } from "./announce";
import type {
  FirstAdminRequestOutput,
  FirstAdminResponseOutput,
  SetupGetResponseOutput,
} from "./definition";
import type { SetupPageT } from "./i18n";
import { resolveSetupView } from "./view";

interface FirstAdminRequest {
  user: JwtPayloadType;
  request: NextRequest | undefined;
  platform: Platform;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: SetupPageT;
}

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
    });
    if (!view) {
      return fail({
        message: t("readOnly.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (status.firstRun && status.writable && !hasSetupCode()) {
      announceSetupCode(logger);
    }
    const showInstaller =
      status.pending &&
      !status.firstRun &&
      stepCookie === null &&
      (await InstallerRepository.isLocalInstallerAllowed(user));
    const summary =
      view.kind === "wizard" && view.step === "done"
        ? await this.getSummary(locale, logger)
        : null;

    return success({
      step: showInstaller
        ? "installer"
        : view.kind === "wizard"
          ? view.step
          : view.kind,
      writable: status.writable,
      summary,
    });
  }

  /**
   * The rule is the same for the page, the command line and the API: only the
   * one-time code opens it, whoever asks and from wherever.
   */
  static async createFirstAdmin(
    data: FirstAdminRequestOutput,
    { user, request, platform, locale, logger, t }: FirstAdminRequest,
  ): Promise<ResponseType<FirstAdminResponseOutput>> {
    const { firstRun, writable } = await SetupStatusRepository.getStatus();
    if (!firstRun) {
      return fail({
        message: t("admin.errors.closed"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (!writable) {
      return fail({
        message: t("readOnly.body"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (!checkSetupCode(data.code)) {
      if (!hasSetupCode()) {
        announceSetupCode(logger);
        return fail({
          message: t("admin.errors.newCode"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      return fail({
        message: t("admin.errors.code"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      const { email, password } = data;
      let signedIn = false;
      const result = await SystemSettingsRepository.saveFirstAdmin(
        { email, password, locale },
        async () => {
          if (platform !== Platform.NEXT_API || !user.leadId) {
            return;
          }
          signedIn = await this.signIn(email, user.leadId, {
            request,
            platform,
            locale,
            logger,
          });
        },
      );
      if (result !== "created") {
        return fail({
          message: t(`admin.errors.${result}`),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      endSetupCode();
      logger.info("The first administrator was created");
      return success({ adminEmail: email, signedIn });
    } catch (error) {
      logger.error(
        "Could not create the first administrator",
        parseError(error),
      );
      return fail({
        message: t("admin.errors.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Signs the new owner in within the same request, before `.env` changes. */
  private static async signIn(
    email: string,
    leadId: string,
    {
      request,
      platform,
      locale,
      logger,
    }: Pick<FirstAdminRequest, "request" | "platform" | "locale" | "logger">,
  ): Promise<boolean> {
    const owner = await UserRepository.getUserByEmail(
      email,
      UserDetailLevel.STANDARD,
      locale,
      logger,
    );
    if (!owner.success) {
      return false;
    }
    const userId = owner.data.id;
    await LeadAuthRepository.linkLeadToUser(leadId, userId, logger);
    const token = await AuthRepository.signJwt(
      {
        id: userId,
        leadId,
        isPublic: false,
        roles: [UserPermissionRole.ADMIN],
      },
      logger,
      locale,
    );
    if (!token.success) {
      return false;
    }
    const session = await SessionRepository.create(
      {
        userId,
        token: token.data,
        expiresAt: new Date(
          Date.now() + AUTH_TOKEN_COOKIE_MAX_AGE_SECONDS * 1000,
        ),
        kind: loginSessionKind(platform, request?.headers, undefined),
      },
      locale,
    );
    if (!session.success) {
      return false;
    }
    const stored = await AuthRepository.storeAuthTokenForPlatform(
      token.data,
      userId,
      leadId,
      platform,
      logger,
      locale,
    );
    return stored.success;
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
