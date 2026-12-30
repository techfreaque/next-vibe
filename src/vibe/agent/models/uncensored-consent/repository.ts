/**
 * Uncensored-model consent repository.
 *
 * Accounts store the consent on `users`, guests on `leads`. A guest's consent
 * moves to the account when the lead is linked on signup/login
 * (carryLeadConsentToUser). The gates (chat stream, image generation, /v1)
 * call {@link UncensoredConsentRepository.gate}.
 */

import "server-only";

import { eq, type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { recordServerConsentEvent } from "@/leads/tracking/wall-events";

import { scopedTranslation as banTranslation } from "../../chat/moderation/public-ban/i18n";
import type { ContentLevelValue } from "../../skills/enum";
import { isApiKeyCall } from "../../usage-meter/policy";
import type { ModelUtilityValue } from "../enum";
import {
  arePublicRulesCurrent,
  isConsentCurrent,
  PUBLIC_RULES_VERSION,
  requiresModelConsent,
  UNCENSORED_CONSENT_AGREE_ALIAS,
  UNCENSORED_CONSENT_VERSION,
} from "./constants";
import type { UncensoredConsentStatus } from "./definition";
import { scopedTranslation, type UncensoredConsentT } from "./i18n";

interface StoredConsent {
  uncensoredConsentAt: Date | null;
  uncensoredConsentVersion: number | null;
  publicRulesAcceptedAt: Date | null;
  publicRulesVersion: number | null;
}

/** Where this caller's consent lives: the account, else the guest's lead. */
type ConsentOwner =
  | { kind: "user"; id: string }
  | { kind: "lead"; id: string }
  | { kind: "none" };

function ownerOf(user: JwtPayloadType): ConsentOwner {
  if (!user.isPublic && user.id) {
    return { kind: "user", id: user.id };
  }
  if (user.leadId) {
    return { kind: "lead", id: user.leadId };
  }
  return { kind: "none" };
}

function toStatus(row: StoredConsent | undefined): UncensoredConsentStatus {
  const consentedAt = row?.uncensoredConsentAt ?? null;
  const version = row?.uncensoredConsentVersion ?? null;
  return {
    underage: false,
    consented: isConsentCurrent(consentedAt, version),
    consentedAt,
    version,
    publicRulesAcceptedAt: row?.publicRulesAcceptedAt ?? null,
    publicRulesVersion: row?.publicRulesVersion ?? null,
  };
}

export class UncensoredConsentRepository {
  private static storedFields(
    table: typeof users | typeof leads,
  ): Pick<typeof users | typeof leads, keyof StoredConsent> {
    return {
      uncensoredConsentAt: table.uncensoredConsentAt,
      uncensoredConsentVersion: table.uncensoredConsentVersion,
      publicRulesAcceptedAt: table.publicRulesAcceptedAt,
      publicRulesVersion: table.publicRulesVersion,
    };
  }

  private static async readStored(
    owner: ConsentOwner,
  ): Promise<StoredConsent | undefined> {
    if (owner.kind === "user") {
      const [row] = await db
        .select(UncensoredConsentRepository.storedFields(users))
        .from(users)
        .where(eq(users.id, owner.id))
        .limit(1);
      return row;
    }
    if (owner.kind === "lead") {
      const [row] = await db
        .select(UncensoredConsentRepository.storedFields(leads))
        .from(leads)
        .where(eq(leads.id, owner.id))
        .limit(1);
      return row;
    }
    return undefined;
  }

  private static async writeStored(
    owner: ConsentOwner,
    value: Partial<StoredConsent>,
  ): Promise<StoredConsent | undefined> {
    const valuesFor = (
      table: typeof users | typeof leads,
    ): { [K in keyof StoredConsent]?: StoredConsent[K] | SQL } & {
      updatedAt: Date;
    } => {
      const currentAge = sql`${table.uncensoredConsentAt} IS NOT NULL AND ${table.uncensoredConsentVersion} >= ${UNCENSORED_CONSENT_VERSION}`;
      const currentRules = sql`${table.publicRulesAcceptedAt} IS NOT NULL AND ${table.publicRulesVersion} = ${PUBLIC_RULES_VERSION}`;
      return {
        updatedAt: new Date(),
        uncensoredConsentAt: value.uncensoredConsentAt
          ? sql`CASE WHEN ${currentAge} THEN ${table.uncensoredConsentAt} ELSE ${value.uncensoredConsentAt.toISOString()}::timestamp END`
          : value.uncensoredConsentAt,
        uncensoredConsentVersion: value.uncensoredConsentAt
          ? sql`CASE WHEN ${currentAge} THEN ${table.uncensoredConsentVersion} ELSE ${value.uncensoredConsentVersion} END`
          : value.uncensoredConsentVersion,
        publicRulesAcceptedAt: value.publicRulesAcceptedAt
          ? sql`CASE WHEN ${currentRules} THEN ${table.publicRulesAcceptedAt} ELSE ${value.publicRulesAcceptedAt.toISOString()}::timestamp END`
          : value.publicRulesAcceptedAt,
        publicRulesVersion: value.publicRulesAcceptedAt
          ? sql`CASE WHEN ${currentRules} THEN ${table.publicRulesVersion} ELSE ${value.publicRulesVersion} END`
          : value.publicRulesVersion,
      };
    };
    if (owner.kind === "user") {
      const [updated] = await db
        .update(users)
        .set(valuesFor(users))
        .where(eq(users.id, owner.id))
        .returning(UncensoredConsentRepository.storedFields(users));
      return updated;
    }
    if (owner.kind === "lead") {
      const [updated] = await db
        .update(leads)
        .set(valuesFor(leads))
        .where(eq(leads.id, owner.id))
        .returning(UncensoredConsentRepository.storedFields(leads));
      return updated;
    }
    return undefined;
  }

  /**
   * Funnel step on the caller's lead (accounts keep theirs too), so drop-off
   * reads per lead: blocked -> shown -> accepted / declined. No lead = no row.
   */
  private static async recordFunnelEvent(
    kind: "accepted" | "blocked",
    user: JwtPayloadType,
    model: string | null,
    logger: EndpointLogger,
  ): Promise<void> {
    if (!user.leadId) {
      return;
    }
    await recordServerConsentEvent(
      { kind, leadId: user.leadId, isPublic: user.isPublic, model },
      logger,
    );
  }

  /** GET: consent status of the caller (account or guest). */
  static async getStatus(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: UncensoredConsentT,
  ): Promise<ResponseType<UncensoredConsentStatus>> {
    try {
      return success(
        toStatus(await UncensoredConsentRepository.readStored(ownerOf(user))),
      );
    } catch (error) {
      logger.error("Failed to read uncensored consent", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  static async getPublicFolderStatus(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: UncensoredConsentT,
    locale: CountryLanguage,
  ): Promise<ResponseType<UncensoredConsentStatus>> {
    const status = await this.getStatus(user, logger, t);
    if (!status.success || user.isPublic) {
      return status;
    }
    const { PublicBanRepository } =
      await import("../../chat/moderation/public-ban/repository");
    const ban = await PublicBanRepository.activeReason(
      user.id,
      logger,
      banTranslation.scopedT(locale).t,
    );
    return ban.success
      ? success({ ...status.data, publicBanReason: ban.data })
      : ban;
  }

  /** POST: save the adult confirmation with the current consent version. */
  static async agree(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: UncensoredConsentT,
    publicRulesVersion?: typeof PUBLIC_RULES_VERSION,
  ): Promise<ResponseType<UncensoredConsentStatus>> {
    const owner = ownerOf(user);
    if (owner.kind === "none") {
      return fail({
        message: t("errors.noIdentity"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    try {
      const now = new Date();
      const value: Partial<StoredConsent> = {
        uncensoredConsentAt: now,
        uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        ...(publicRulesVersion === PUBLIC_RULES_VERSION
          ? { publicRulesAcceptedAt: now, publicRulesVersion }
          : {}),
      };
      const saved = await UncensoredConsentRepository.writeStored(owner, value);
      if (!saved) {
        return fail({
          message: t("errors.noIdentity"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Uncensored consent confirmed", {
        owner: owner.kind,
        id: owner.id,
      });
      await UncensoredConsentRepository.recordFunnelEvent(
        "accepted",
        user,
        null,
        logger,
      );
      return success(toStatus(saved));
    } catch (error) {
      logger.error("Failed to save uncensored consent", parseError(error));
      return fail({
        message: t("errors.saveFailed"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** DELETE: withdraw the confirmation. */
  static async withdraw(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: UncensoredConsentT,
  ): Promise<ResponseType<UncensoredConsentStatus>> {
    const owner = ownerOf(user);
    if (owner.kind === "none") {
      return fail({
        message: t("errors.noIdentity"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    try {
      const value: StoredConsent = {
        uncensoredConsentAt: null,
        uncensoredConsentVersion: null,
        publicRulesAcceptedAt: null,
        publicRulesVersion: null,
      };
      if (!(await UncensoredConsentRepository.writeStored(owner, value))) {
        return success(
          toStatus(await UncensoredConsentRepository.readStored(owner)),
        );
      }
      logger.info("Uncensored consent withdrawn", {
        owner: owner.kind,
        id: owner.id,
      });
      return success(toStatus(value));
    } catch (error) {
      logger.error("Failed to withdraw uncensored consent", parseError(error));
      return fail({
        message: t("errors.saveFailed"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /**
   * Uncensored models and explicit adult image routes need current consent. Refuses with
   * CONSENT_REQUIRED (clients open the consent dialog on it) and a message
   * that tells CLI / MCP / AI callers exactly how a human confirms.
   */
  static async gate(params: {
    content: typeof ContentLevelValue | undefined;
    utilities?: readonly (typeof ModelUtilityValue)[];
    modelName: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    /**
     * "api" = /v1 key callers: point at the API keys page, not the chat.
     * Default: what the call is billed as.
     */
    surface?: "chat" | "api";
  }): Promise<ResponseType<void>> {
    const { content, modelName, user, locale, logger } = params;
    const surface = params.surface ?? (isApiKeyCall() ? "api" : "chat");
    if (!requiresModelConsent(content, params.utilities)) {
      return success();
    }
    const { t } = scopedTranslation.scopedT(locale);
    const owner = ownerOf(user);
    let stored: StoredConsent | undefined;
    try {
      stored = await UncensoredConsentRepository.readStored(owner);
    } catch (error) {
      logger.error(
        "Uncensored consent lookup failed - refusing the model",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
    const status = toStatus(stored);
    if (status.consented) {
      return success();
    }
    const denialCode = !stored
      ? "model-consent-owner-record-missing"
      : status.consentedAt === null
        ? "model-consent-not-recorded"
        : "model-consent-version-outdated";
    const refusalDetail = {
      ownerKind: owner.kind,
      storedVersion: status.version,
      requiredVersion: UNCENSORED_CONSENT_VERSION,
      surface,
    };
    logger.info("Uncensored model consent gate refused admission", {
      denialCode,
      refusalDetail,
    });
    // /v1 key callers are not in the chat funnel (no dialog to show).
    if (surface !== "api") {
      await UncensoredConsentRepository.recordFunnelEvent(
        "blocked",
        user,
        modelName,
        logger,
      );
    }
    return withRouteFailureSource(
      fail({
        message:
          surface === "api"
            ? t("gate.apiRequired", { model: modelName })
            : t("gate.required", {
                model: modelName,
                command: `vibe ${UNCENSORED_CONSENT_AGREE_ALIAS} --confirm=true`,
              }),
        errorType: ErrorResponseTypes.CONSENT_REQUIRED,
        expected: true,
      }),
      "handler-result",
      denialCode,
      refusalDetail,
    );
  }

  /** Signup/login carries the guest's current confirmation to the account. */
  static async carryLeadConsentToUser(
    leadId: string,
    userId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      const lead = await UncensoredConsentRepository.readStored({
        kind: "lead",
        id: leadId,
      });
      if (!lead || !toStatus(lead).consented) {
        return;
      }
      const rulesCurrent = arePublicRulesCurrent(
        lead.publicRulesAcceptedAt,
        lead.publicRulesVersion,
      );
      await UncensoredConsentRepository.writeStored(
        { kind: "user", id: userId },
        {
          uncensoredConsentAt: lead.uncensoredConsentAt,
          uncensoredConsentVersion: lead.uncensoredConsentVersion,
          ...(rulesCurrent
            ? {
                publicRulesAcceptedAt: lead.publicRulesAcceptedAt,
                publicRulesVersion: lead.publicRulesVersion,
              }
            : {}),
        },
      );
      logger.debug("Carried guest uncensored consent to account", {
        leadId,
        userId,
      });
    } catch (error) {
      logger.error(
        "Failed to carry uncensored consent to account",
        parseError(error),
        {
          leadId,
          userId,
        },
      );
    }
  }
}
