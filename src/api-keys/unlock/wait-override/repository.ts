/**
 * Per-account API waiting period: an admin sets another card waiting period
 * for one account (api_unlock_settings), or clears it so the global
 * API_UNLOCK_CARD_WAIT_DAYS applies. The unlock decision cache is reset at
 * once so /v1 follows the change on the next request.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { apiUnlockSettings } from "../db";
import type { ApiUnlockT } from "../i18n";
import {
  apiUnlockConfig,
  loadCardWaitDaysOverride,
  resetApiUnlockCache,
} from "../status";
import type {
  ApiUnlockWaitOverrideGetResponseOutput,
  ApiUnlockWaitOverridePostRequestOutput,
  ApiUnlockWaitOverridePostResponseOutput,
} from "./definition";

async function state(
  userId: string,
): Promise<ApiUnlockWaitOverrideGetResponseOutput> {
  const overrideDays = await loadCardWaitDaysOverride(userId);
  const globalDays = apiUnlockConfig().cardWaitDays;
  return {
    overrideDays,
    globalDays,
    effectiveDays: overrideDays ?? globalDays,
  };
}

async function userExists(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return Boolean(row);
}

export class ApiUnlockWaitOverrideRepository {
  static async get(
    userId: string,
    logger: EndpointLogger,
    t: ApiUnlockT,
  ): Promise<ResponseType<ApiUnlockWaitOverrideGetResponseOutput>> {
    try {
      if (!(await userExists(userId))) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success(await state(userId));
    } catch (error) {
      logger.error("API unlock wait override read failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async set(
    admin: JwtPrivatePayloadType,
    data: ApiUnlockWaitOverridePostRequestOutput,
    logger: EndpointLogger,
    t: ApiUnlockT,
  ): Promise<ResponseType<ApiUnlockWaitOverridePostResponseOutput>> {
    const clear = data.clear === true;
    if (!clear && data.days === undefined) {
      return fail({
        message: t("waitOverride.errors.daysRequired"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      if (!(await userExists(data.userId))) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const days = clear ? null : (data.days ?? null);
      const now = new Date();
      await db
        .insert(apiUnlockSettings)
        .values({
          userId: data.userId,
          cardWaitDaysOverride: days,
          updatedBy: admin.id,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: apiUnlockSettings.userId,
          set: {
            cardWaitDaysOverride: days,
            updatedBy: admin.id,
            updatedAt: now,
          },
        });
      resetApiUnlockCache(data.userId);
      logger.info("API unlock wait override set", {
        userId: data.userId,
        days,
        adminId: admin.id,
      });
      return success(await state(data.userId));
    } catch (error) {
      logger.error("API unlock wait override failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
