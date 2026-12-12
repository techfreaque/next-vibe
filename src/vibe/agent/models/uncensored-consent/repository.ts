/**
 * Uncensored-model consent repository.
 *
 * Accounts store the consent on `users`, guests on `leads`. A guest's consent
 * moves to the account when the lead is linked on signup/login
 * (carryLeadConsentToUser). The gates (chat stream, image generation, /v1)
 * call {@link UncensoredConsentRepository.gate}.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { recordServerConsentEvent } from "@/leads/tracking/wall-events";

import type { ContentLevelValue } from "../../skills/enum";
import type { ModelUtilityValue } from "../enum";
import {
  isConsentCurrent,
  requiresModelConsent,
  UNCENSORED_CONSENT_VERSION,
} from "./constants";
import type { UncensoredConsentStatus } from "./definition";
import { scopedTranslation, type UncensoredConsentT } from "./i18n";

interface StoredConsent {
  uncensoredConsentAt: Date | null;
  uncensoredConsentVersion: number | null;
  uncensoredUnderageAt: Date | null;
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
  const underage = Boolean(row?.uncensoredUnderageAt);
  return {
    underage,
    consented: !underage && isConsentCurrent(consentedAt, version),
    consentedAt,
    version,
  };
}

export class UncensoredConsentRepository {
  private static async readStored(
    owner: ConsentOwner,
  ): Promise<StoredConsent | undefined> {
    if (owner.kind === "user") {
      const [row] = await db
        .select({
          uncensoredConsentAt: users.uncensoredConsentAt,
          uncensoredConsentVersion: users.uncensoredConsentVersion,
          uncensoredUnderageAt: users.uncensoredUnderageAt,
        })
        .from(users)
        .where(eq(users.id, owner.id))
        .limit(1);
      return row;
    }
    if (owner.kind === "lead") {
      const [row] = await db
        .select({
          uncensoredConsentAt: leads.uncensoredConsentAt,
          uncensoredConsentVersion: leads.uncensoredConsentVersion,
          uncensoredUnderageAt: leads.uncensoredUnderageAt,
        })
        .from(leads)
        .where(eq(leads.id, owner.id))
        .limit(1);
      return row;
    }
    return undefined;
  }

  private static async writeStored(
    owner: ConsentOwner,
    value: StoredConsent,
  ): Promise<boolean> {
    if (owner.kind === "user") {
      const updated = await db
        .update(users)
        .set({ ...value, updatedAt: new Date() })
        .where(
          and(
            eq(users.id, owner.id),
            value.uncensoredUnderageAt
              ? undefined
              : isNull(users.uncensoredUnderageAt),
          ),
        )
        .returning({ id: users.id });
      return updated.length > 0;
    }
    if (owner.kind === "lead") {
      const updated = await db
        .update(leads)
        .set({ ...value, updatedAt: new Date() })
        .where(
          and(
            eq(leads.id, owner.id),
            value.uncensoredUnderageAt
              ? undefined
              : isNull(leads.uncensoredUnderageAt),
          ),
        )
        .returning({ id: leads.id });
      return updated.length > 0;
    }
    return false;
  }

  static async isUnderage(user: JwtPayloadType): Promise<boolean> {
    const stored = await UncensoredConsentRepository.readStored(ownerOf(user));
    return Boolean(stored?.uncensoredUnderageAt);
  }

  /**
   * Funnel step on the caller's lead (accounts keep theirs too), so drop-off
   * reads per lead: blocked -> shown -> accepted / declined. No lead = no row.
   */
  private static async recordFunnelEvent(
    kind: "accepted" | "underage" | "blocked",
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

  /** POST: save the age choice, with the current consent text for adults. */
  static async recordDecision(
    confirm: boolean,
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
      const now = new Date();
      const value: StoredConsent = {
        uncensoredConsentAt: confirm ? now : null,
        uncensoredConsentVersion: confirm ? UNCENSORED_CONSENT_VERSION : null,
        uncensoredUnderageAt: confirm ? null : now,
      };
      const saved = await UncensoredConsentRepository.writeStored(owner, value);
      if (!saved) {
        const status = toStatus(
          await UncensoredConsentRepository.readStored(owner),
        );
        if (status.underage) {
          return fail({
            message: t("widget.underageBody"),
            errorType: ErrorResponseTypes.FORBIDDEN,
            expected: true,
          });
        }
        return fail({
          message: t("errors.noIdentity"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Uncensored consent decision recorded", {
        owner: owner.kind,
        id: owner.id,
        underage: !confirm,
      });
      await UncensoredConsentRepository.recordFunnelEvent(
        confirm ? "accepted" : "underage",
        user,
        null,
        logger,
      );
      return success(toStatus(value));
    } catch (error) {
      logger.error("Failed to save uncensored consent", parseError(error));
      return fail({
        message: t("errors.saveFailed"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  static async agree(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: UncensoredConsentT,
  ): Promise<ResponseType<UncensoredConsentStatus>> {
    return await UncensoredConsentRepository.recordDecision(
      true,
      user,
      logger,
      t,
    );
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
        uncensoredUnderageAt: null,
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
    /** "api" = /v1 key callers: point at the API keys page, not the chat. */
    surface?: "chat" | "api";
  }): Promise<ResponseType<void>> {
    const { content, modelName, user, locale, logger, surface } = params;
    if (!requiresModelConsent(content, params.utilities)) {
      return success();
    }
    const { t } = scopedTranslation.scopedT(locale);
    let stored: StoredConsent | undefined;
    try {
      stored = await UncensoredConsentRepository.readStored(ownerOf(user));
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
    if (status.underage) {
      return fail({
        message: t("widget.underageBody"),
        errorType: ErrorResponseTypes.FORBIDDEN,
        expected: true,
      });
    }
    if (status.consented) {
      return success();
    }
    logger.debug("Uncensored model refused: no consent", {
      model: modelName,
      isPublic: user.isPublic,
      storedVersion: stored?.uncensoredConsentVersion ?? null,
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
    return fail({
      message: t(surface === "api" ? "gate.apiRequired" : "gate.required", {
        model: modelName,
      }),
      errorType: ErrorResponseTypes.CONSENT_REQUIRED,
      expected: true,
    });
  }

  /**
   * Signup/login carries the guest's choice to the account.
   * An under-18 decision takes precedence over adult consent.
   */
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
      const leadStatus = toStatus(lead);
      if (!lead || (!leadStatus.consented && !leadStatus.underage)) {
        return;
      }
      const account = await UncensoredConsentRepository.readStored({
        kind: "user",
        id: userId,
      });
      const accountStatus = toStatus(account);
      if (
        accountStatus.underage ||
        (!leadStatus.underage && accountStatus.consented)
      ) {
        return;
      }
      await UncensoredConsentRepository.writeStored(
        { kind: "user", id: userId },
        lead,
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
