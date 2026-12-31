/**
 * "Free capacity is back" mails, sent five minutes after the pool opens again:
 * at 00:00 UTC with the plan rule, every hour with the hour rule.
 *
 * A request is a funnel:notify event booked before that opening
 * (funnel/repository.ts). Each account gets at most one mail per opening; the
 * funnel:notifySent event marks it. Microsoft consumer addresses are skipped
 * while Microsoft blocks our mail IP (the chat shows them the countdown only).
 */

import "server-only";

import { and, eq, gte, inArray, like, lt } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isMicrosoftConsumerMail } from "@/user/public/signup/microsoft-mail";

import { publicCapEvents } from "../../db";
import { PublicCapRepository } from "../../repository";
import { FUNNEL_EVENT_PREFIX, funnelEventKind } from "../constants";
import { FreeTierFunnelRepository } from "../repository";
import type { FreeTierNotifyResponse } from "./definition";
import type { FreeTierNotifyT } from "./i18n";
import { sendCapacityBackMail } from "./mail";

const HOUR_MS = 60 * 60 * 1000;

export class FreeTierNotifyRepository {
  static async sendDue(
    logger: EndpointLogger,
    t: FreeTierNotifyT,
    now: Date = new Date(),
  ): Promise<ResponseType<FreeTierNotifyResponse>> {
    try {
      const { openedAt, opensAt } = await PublicCapRepository.readPool(now);
      if (now.getTime() - openedAt.getTime() >= HOUR_MS) {
        // This opening was handled in its first hour.
        return success({ sent: 0, skipped: 0 });
      }
      const previousOpening = new Date(
        2 * openedAt.getTime() - opensAt.getTime(),
      );
      const requests = await db
        .selectDistinct({ leadId: publicCapEvents.leadId })
        .from(publicCapEvents)
        .where(
          and(
            like(publicCapEvents.kind, `${FUNNEL_EVENT_PREFIX}notify:%`),
            gte(publicCapEvents.createdAt, previousOpening),
            lt(publicCapEvents.createdAt, openedAt),
          ),
        );
      const leadIds = requests
        .map((row) => row.leadId)
        .filter((id): id is string => id !== null);
      if (leadIds.length === 0) {
        return success({ sent: 0, skipped: 0 });
      }
      const alreadySent = new Set(
        (
          await db
            .select({ leadId: publicCapEvents.leadId })
            .from(publicCapEvents)
            .where(
              and(
                like(
                  publicCapEvents.kind,
                  `${FUNNEL_EVENT_PREFIX}notifySent:%`,
                ),
                gte(publicCapEvents.createdAt, openedAt),
                inArray(publicCapEvents.leadId, leadIds),
              ),
            )
        ).map((row) => row.leadId),
      );
      const recipients = await db
        .select({
          leadId: userLeadLinks.leadId,
          userId: users.id,
          email: users.email,
          privateName: users.privateName,
          locale: users.locale,
        })
        .from(userLeadLinks)
        .innerJoin(users, eq(users.id, userLeadLinks.userId))
        .where(inArray(userLeadLinks.leadId, leadIds));

      let sent = 0;
      let skipped = 0;
      const mailedUsers = new Set<string>();
      for (const recipient of recipients) {
        if (
          alreadySent.has(recipient.leadId) ||
          mailedUsers.has(recipient.userId) ||
          isMicrosoftConsumerMail(recipient.email)
        ) {
          skipped += 1;
          continue;
        }
        mailedUsers.add(recipient.userId);
        const delivered = await sendCapacityBackMail(
          recipient,
          openedAt,
          logger,
        );
        if (!delivered) {
          skipped += 1;
          continue;
        }
        await FreeTierFunnelRepository.insert(
          funnelEventKind("notifySent", "slotFull", "slotFull"),
          recipient.leadId,
        );
        sent += 1;
      }
      logger.info("[FreeTierFunnel] capacity-back mails sent", {
        requested: leadIds.length,
        sent,
        skipped,
      });
      return success({ sent, skipped });
    } catch (error) {
      logger.error(
        "[FreeTierFunnel] capacity-back mails failed",
        parseError(error),
      );
      return fail({
        message: t("errors.failed.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
