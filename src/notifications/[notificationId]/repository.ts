import "server-only";

import { and, eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { notifications } from "../db";
import type { NotificationsT } from "../i18n";
import type { NotificationRecordOutput } from "./definition";

export class NotificationRecordRepository {
  static readonly columns = {
    id: notifications.id,
    type: notifications.type,
    title: notifications.title,
    body: notifications.body,
    link: notifications.link,
    read: notifications.read,
    createdAt: notifications.createdAt,
  };

  static async get(
    id: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: NotificationsT,
  ): Promise<ResponseType<NotificationRecordOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      const [item] = await db
        .select(NotificationRecordRepository.columns)
        .from(notifications)
        .where(and(eq(notifications.id, id), eq(notifications.userId, user.id)))
        .limit(1);
      return item
        ? success(item)
        : fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
    } catch (error) {
      logger.error("Failed to load notification", parseError(error));
      return fail({
        message: t("errors.serverError.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
