import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { posTerminals } from "../db";
import { POS_ORDER_LIST_ALIAS } from "../order/list/constants";
import { POS_TERMINALS_ALIAS } from "../terminal/list/constants";
import type {
  PosDashboardRequestOutput,
  PosDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { posDashboard } from "./layout";

/** Opens the till overview of a company with the buttons a role may use. */
export class PosDashboardRepository {
  static async open(
    { companyId, period, editing }: PosDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PosDashboardResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      user.id,
      companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    const member = access.data;
    const data = member ? { companyId: member.companyId } : undefined;
    const canWrite =
      member !== null && member.role !== CompanyMemberRole.VIEWER;
    const tillCount = member
      ? await db.$count(
          posTerminals,
          eq(posTerminals.companyId, member.companyId),
        )
      : 0;
    return SenseDashboardRepository.open({
      shipped: posDashboard,
      title: t("get.title"),
      actor: { user, locale },
      companyId: member?.companyId ?? null,
      canShare:
        member?.role === CompanyMemberRole.OWNER ||
        member?.role === CompanyMemberRole.ADMIN,
      period,
      editing,
      logger,
      notice: !member
        ? { title: t("get.noCompany") }
        : tillCount === 0
          ? {
              title: t("get.noTills.title"),
              message: t("get.noTills.message"),
              action: canWrite
                ? {
                    tool: "pos_terminal_create_POST",
                    label: t("get.actions.createTill"),
                  }
                : undefined,
            }
          : undefined,
      actions: [
        {
          tool: POS_ORDER_LIST_ALIAS,
          label: t("get.actions.salesHistory"),
          data,
        },
        ...(canWrite
          ? [
              {
                tool: "pos_terminal_create_POST",
                label: t("get.actions.newTill"),
              },
            ]
          : []),
      ],
      links: [
        { tool: POS_ORDER_LIST_ALIAS, label: t("get.links.sales"), data },
        { tool: POS_TERMINALS_ALIAS, label: t("get.links.tills"), data },
      ],
    });
  }
}
