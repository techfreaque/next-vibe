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

// Permission checks within one endpoint call share a decision. A new endpoint
// call (including a WebSocket subscription) reads the current database state.
const consentByCall = new WeakMap<
  PgQueryContext,
  Map<string, Promise<ResponseType<void>>>
>();

export async function requirePublicFolderConsent(
  rootFolderId: DefaultFolderId | null | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  if (rootFolderId !== DefaultFolderId.PUBLIC) {
    return success();
  }

  const call = currentPgQueryContext();
  if (!call) {
    return readPublicFolderConsent(user, logger, locale);
  }
  const key = `${user.isPublic ? "lead" : "user"}:${user.isPublic ? user.leadId : user.id}:${locale}`;
  let decisions = consentByCall.get(call);
  if (!decisions) {
    decisions = new Map();
    consentByCall.set(call, decisions);
  }
  const cached = decisions.get(key);
  if (cached) {
    return cached;
  }
  const decision = readPublicFolderConsent(user, logger, locale);
  decisions.set(key, decision);
  return decision;
}

async function readPublicFolderConsent(
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  const { UncensoredConsentRepository } =
    await import("../../models/uncensored-consent/repository");
  const { t } = scopedTranslation.scopedT(locale);
  const status = await UncensoredConsentRepository.getStatus(user, logger, t);
  if (!status.success) {
    return status;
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
