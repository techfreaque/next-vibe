/**
 * Vibe Frame Config - Repository
 *
 * For each requested integration:
 *  1. Resolve endpoint identifier (integration.endpoint ?? integration.id)
 *  2. Skip if hasRendered: true
 *  3. If leadId or authToken is present: mint a short-lived (30s) single-use
 *     exchange token in DB and embed it as ?et= in the iframe URL
 *  4. If neither is present: return a plain iframe URL (middleware creates
 *     a new lead on first load as it would for any page visit)
 *  5. Return { widgets: [{ frameId, widgetUrl }] }
 *
 * Identity (leadId + authToken) comes from the POST body - the embed script
 * is always cross-origin and cannot read our domain cookies. The host page
 * operator passes their user's identity here.
 *
 * The redeemed token becomes the frame's own httpOnly cookies (see
 * frame-identity.ts), so body identity is only
 * carried when it is PROVEN (prober 2026-11-29 minted tokens with junk
 * authTokens and foreign leadIds): an authToken must be a valid signed JWT
 * with a live session, and its user's own lead is carried; a bare leadId is
 * carried only when it is the caller's own lead. Anything else is dropped and
 * the frame starts a fresh guest lead.
 */

import "server-only";

import { randomBytes } from "node:crypto";

import { coreClientEnv as envClient } from "../../../core/env-client";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { foreignScriptRejectionOutcome } from "../../../logger/http-refusal";
import { httpCallerForLogger } from "../../../logger/security-event";
import type { EndpointLogger } from "../../../logger/types";
import { frameExchangeTokens } from "../db";
import { generateFrameId } from "../types";
import type {
  IntegrationRequest,
  VibeFrameConfigRequestOutput,
  VibeFrameConfigResponseOutput,
  WidgetResponse,
} from "./definition";
import { scopedTranslation } from "./i18n";

// ─── Repository ──────────────────────────────────────────────────────────────

export class VibeFrameConfigRepository {
  private static readonly EXCHANGE_TOKEN_TTL_MS = 30_000; // 30 seconds

  /**
   * Mint a short-lived single-use exchange token.
   * leadId is nullable: if absent, middleware creates a new lead on redemption.
   * Only called when at least one of leadId / authToken is provided.
   */
  private static async mintExchangeToken(
    leadId: string | undefined,
    authToken: string | undefined,
  ): Promise<string> {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(
      Date.now() + VibeFrameConfigRepository.EXCHANGE_TOKEN_TTL_MS,
    );

    await db.insert(frameExchangeTokens).values({
      leadId: leadId ?? null,
      token,
      authToken: authToken ?? null,
      expiresAt,
    });

    return token;
  }

  private static buildFrameUrl(
    locale: CountryLanguage,
    endpointId: string,
    frameId: string,
    exchangeToken: string | undefined,
    integration: IntegrationRequest,
  ): string {
    const base = envClient.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
    // endpoint "contact_POST" → path "contact/POST"
    // endpoint "agent_search_kagi_POST" → path "agent/search/kagi/POST"
    const endpointPath = endpointId.replaceAll("_", "/");
    const url = new URL(`${base}/${locale}/frame/${endpointPath}`);

    url.searchParams.set("frameId", frameId);
    if (exchangeToken) {
      url.searchParams.set("et", exchangeToken);
    }

    if (integration.theme && integration.theme !== "system") {
      url.searchParams.set("theme", integration.theme);
    }
    if (integration.urlPathParams) {
      url.searchParams.set(
        "urlPathParams",
        JSON.stringify(integration.urlPathParams),
      );
    }
    if (integration.data) {
      url.searchParams.set("data", JSON.stringify(integration.data));
    }

    return url.toString();
  }

  /**
   * Identity the exchange token may carry. Only proven identity survives:
   * - authToken: verified signature + live session; carries the token user's
   *   own lead (a different body leadId is ignored).
   * - leadId alone: carried only when it is the caller's own lead.
   * A present but invalid authToken is refused (the integrator must know).
   */
  static async resolveFrameIdentity({
    leadId,
    authToken,
    user,
    locale,
    logger,
  }: {
    leadId: string | undefined;
    authToken: string | undefined;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
  }): Promise<
    ResponseType<{ leadId: string | undefined; authToken: string | undefined }>
  > {
    if (authToken) {
      const { AuthRepository } =
        await import("../../../identity/auth/repository");
      const verified = await AuthRepository.verifyJwt(
        authToken,
        logger,
        locale,
      );
      const session = verified.success
        ? await AuthRepository.validateSession(
            authToken,
            verified.data.id,
            locale,
            logger,
          )
        : null;
      if (!verified.success || !session) {
        logger.warn("[VibeFrame] Refused mount with an invalid authToken", {
          tokenLength: authToken.length,
          hasLeadId: Boolean(leadId),
        });
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("post.repository.invalidAuthToken"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }
      if (leadId && leadId !== session.leadId) {
        logger.warn(
          "[VibeFrame] Ignored a leadId that is not the token user's",
          {
            userId: session.id,
          },
        );
      }
      return success({ leadId: session.leadId, authToken });
    }
    if (leadId && leadId !== user.leadId) {
      const caller = httpCallerForLogger(logger);
      const scriptedOutcome = foreignScriptRejectionOutcome(caller);
      const evidence = {
        callerIsPublic: user.isPublic,
        ...(caller && { httpCaller: caller }),
      };
      if (scriptedOutcome === null) {
        logger.warn("[VibeFrame] Ignored an unproven leadId", evidence);
      } else {
        logger.info(scriptedOutcome, {
          endpoint: "vibe-frame/mount",
          reason: "unproven-lead-id",
          ...evidence,
        });
      }
      return success({ leadId: undefined, authToken: undefined });
    }
    return success({ leadId, authToken: undefined });
  }

  static async config({
    data,
    user,
    locale,
    logger,
  }: {
    data: VibeFrameConfigRequestOutput;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
  }): Promise<ResponseType<VibeFrameConfigResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const { integrations } = data;

      if (!integrations || integrations.length === 0) {
        return success({ widgets: [] });
      }

      const identity = await VibeFrameConfigRepository.resolveFrameIdentity({
        leadId: data.leadId,
        authToken: data.authToken,
        user,
        locale,
        logger,
      });
      if (!identity.success) {
        return identity;
      }
      const { leadId, authToken } = identity.data;

      // leadId and authToken come from the POST body - provided by the host page.
      // Mint an exchange token only when there is identity to carry.
      // If neither is present, the iframe URL has no ?et= and the middleware
      // creates a fresh lead on first load (standard behaviour for any visitor).
      const needsToken = Boolean(leadId ?? authToken);

      const widgets: WidgetResponse[] = [];

      for (const integration of integrations) {
        // Skip already-rendered integrations (bandwidth optimisation)
        if (integration.hasRendered) {
          continue;
        }

        const endpointId = integration.endpoint ?? integration.id;
        const frameId = integration.frameId ?? generateFrameId();

        try {
          let exchangeToken: string | undefined;
          if (needsToken) {
            exchangeToken = await VibeFrameConfigRepository.mintExchangeToken(
              leadId,
              authToken,
            );
          }

          const widgetUrl = VibeFrameConfigRepository.buildFrameUrl(
            locale,
            endpointId,
            frameId,
            exchangeToken,
            integration,
          );

          widgets.push({ frameId, widgetUrl });
        } catch (err) {
          logger.error("Failed to mint exchange token", {
            endpointId,
            error: parseError(err).message,
          });
          return fail({
            message: t("post.repository.tokenMintFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
      }

      return success({ widgets });
    } catch (error) {
      logger.error("VibeFrame config failed", parseError(error));
      return fail({
        message: t("post.repository.configFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
