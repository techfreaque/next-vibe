import "server-only";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  currentPgQueryContext,
  type PgQueryContext,
} from "next-vibe/database/query-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  arePublicRulesCurrent,
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_AGREE_ALIAS,
} from "../../models/uncensored-consent/constants";
import { scopedTranslation } from "../../models/uncensored-consent/i18n";
import type { PublicBanReasonValue } from "../moderation/public-ban/enum";
import { scopedTranslation as banTranslation } from "../moderation/public-ban/i18n";

// Permission checks within one endpoint call share a decision. A new endpoint
// call (including a WebSocket subscription) reads the current database state.
const accessByCall = new WeakMap<
  PgQueryContext,
  Map<string, Promise<ResponseType<void>>>
>();

function publicFolderBanDenial(
  reason: typeof PublicBanReasonValue,
  locale: CountryLanguage,
): ReturnType<typeof fail> {
  const { t } = banTranslation.scopedT(locale);
  return fail({
    message: t("denied", {
      notice: t("notice"),
      label: t("noticeReason"),
      reason: t(reason),
    }),
    errorType: ErrorResponseTypes.FORBIDDEN,
    expected: true,
  });
}

export async function requirePublicFolderConsent(
  rootFolderId: DefaultFolderId | null | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  ownerId?: string | null,
): Promise<ResponseType<void>> {
  const publicRoot = rootFolderId === DefaultFolderId.PUBLIC;
  const foreignShared =
    rootFolderId === DefaultFolderId.SHARED &&
    !user.isPublic &&
    ownerId !== undefined &&
    ownerId !== user.id;
  if (!publicRoot && !foreignShared) {
    return success();
  }

  const call = currentPgQueryContext();
  if (!call) {
    return readAccess(publicRoot, user, logger, locale);
  }
  const key = `${rootFolderId}:${user.isPublic ? "lead" : "user"}:${user.isPublic ? user.leadId : user.id}:${locale}`;
  let decisions = accessByCall.get(call);
  if (!decisions) {
    decisions = new Map();
    accessByCall.set(call, decisions);
  }
  const cached = decisions.get(key);
  if (cached) {
    return cached;
  }
  const decision = readAccess(publicRoot, user, logger, locale);
  decisions.set(key, decision);
  return decision;
}

async function readAccess(
  publicRoot: boolean,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  if (!publicRoot) {
    if (user.isPublic) {
      return success();
    }
    const { PublicBanRepository } =
      await import("../moderation/public-ban/repository");
    const ban = await PublicBanRepository.activeReason(
      user.id,
      logger,
      banTranslation.scopedT(locale).t,
    );
    if (!ban.success) {
      return ban;
    }
    return ban.data ? publicFolderBanDenial(ban.data, locale) : success();
  }

  const { UncensoredConsentRepository } =
    await import("../../models/uncensored-consent/repository");
  const { t } = scopedTranslation.scopedT(locale);
  const status = await UncensoredConsentRepository.getPublicFolderStatus(
    user,
    logger,
    t,
    locale,
  );
  if (!status.success) {
    return status;
  }
  if (status.data.publicBanReason) {
    return publicFolderBanDenial(status.data.publicBanReason, locale);
  }
  if (
    status.data.consented &&
    arePublicRulesCurrent(
      status.data.publicRulesAcceptedAt,
      status.data.publicRulesVersion,
    )
  ) {
    return success();
  }
  return fail({
    message: t("publicRules.required", {
      path: `/${locale}/threads/${DefaultFolderId.PUBLIC}`,
      command: `vibe ${UNCENSORED_CONSENT_AGREE_ALIAS} --confirm=true --acceptPublicRulesVersion=${PUBLIC_RULES_VERSION}`,
      rules: [
        t("publicRules.minors"),
        t("publicRules.illegal"),
        t("publicRules.adults"),
        t("publicRules.moderation"),
      ].join("\n"),
    }),
    errorType: ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED,
    expected: true,
  });
}
