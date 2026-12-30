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
import { z } from "zod";

import { notifications } from "../db";
import { notificationGroupTypes } from "../enum";
import type { NotificationsT } from "../i18n";
import type { NotificationRecordOutput } from "./definition";

const contractReference = z.object({
  contractId: z.uuid(),
  companyId: z.uuid(),
});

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
      const [row] = await db
        .select({
          ...NotificationRecordRepository.columns,
          metadata: notifications.metadata,
        })
        .from(notifications)
        .where(and(eq(notifications.id, id), eq(notifications.userId, user.id)))
        .limit(1);
      if (!row) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { metadata, ...item } = row;
      const contract = contractReference.safeParse(metadata);
      if (
        notificationGroupTypes.team.some((type) => type === item.type) &&
        contract.success
      ) {
        const { contractId, companyId } = contract.data;
        const query = new URLSearchParams({
          app: "contracts",
          catalogCompanyId: companyId,
          "arg.contractId": contractId,
        });
        return success({ ...item, contractLink: `/tools/contract?${query}` });
      }
      return success(item);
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
