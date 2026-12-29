import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { FIRST_REPLY_DEFAULT_PERIOD } from "../../constants";
import type { SupportTicketsT } from "../../i18n";
import { SupportTicketRepository } from "../../repository";
import type {
  SupportTicketsAdminListRequestOutput,
  SupportTicketsAdminListResponseOutput,
} from "./definition";
import { supportQueueDashboard } from "./layout";

export async function openSupportQueue(
  data: SupportTicketsAdminListRequestOutput,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  t: SupportTicketsT,
): Promise<ResponseType<SupportTicketsAdminListResponseOutput>> {
  const report = await SupportTicketRepository.listAdmin(
    data,
    user.id,
    logger,
    t,
  );
  if (!report.success || data.figures?.length) {
    return report;
  }
  const {
    search,
    status,
    category,
    priority,
    assignee,
    needsReply,
    customerId,
    partnerId,
    beforeCreatedAt,
  } = data;
  const opened = await SenseDashboardRepository.open({
    shipped: supportQueueDashboard,
    title: t("admin.list.title"),
    actor: { user, locale },
    companyId: null,
    canShare: true,
    period: data.period ?? data.replyPeriod,
    defaultRange: sensePeriodRange(FIRST_REPLY_DEFAULT_PERIOD),
    editing: data.editing,
    sourceParams: {
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
      ...(priority ? { priority } : {}),
      ...(assignee ? { assignee } : {}),
      ...(needsReply !== undefined ? { needsReply } : {}),
      ...(customerId ? { customerId } : {}),
      ...(partnerId ? { partnerId } : {}),
      ...(beforeCreatedAt
        ? { beforeCreatedAt: beforeCreatedAt.toISOString() }
        : {}),
    },
    logger,
  });
  return opened.success ? success({ ...report.data, ...opened.data }) : opened;
}
