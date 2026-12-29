import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { warehouses } from "../db";
import { INVENTORY_STOCK_ALIAS } from "../stock/list/constants";
import { INVENTORY_TRANSFERS_ALIAS } from "../transfer/list/constants";
import { INVENTORY_WAREHOUSES_ALIAS } from "../warehouse/list/constants";
import type {
  InventoryDashboardRequestOutput,
  InventoryDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { inventoryDashboard } from "./layout";

/** Opens the inventory overview of a company with the buttons a role may use. */
export class InventoryDashboardRepository {
  static async open(
    { companyId, period, editing }: InventoryDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InventoryDashboardResponseOutput>> {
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
    const warehouseCount = member
      ? await db.$count(
          warehouses,
          and(
            eq(warehouses.companyId, member.companyId),
            eq(warehouses.isActive, true),
          ),
        )
      : 0;
    return SenseDashboardRepository.open({
      shipped: inventoryDashboard,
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
        : warehouseCount === 0
          ? {
              title: t("get.noWarehouses.title"),
              message: t("get.noWarehouses.message"),
              action: canWrite
                ? {
                    tool: "inventory_warehouse_create_POST",
                    label: t("get.actions.createWarehouse"),
                    data,
                    created: {
                      tool: "inventory_warehouse_warehouseId_get_GET",
                      param: "warehouseId",
                      idPath: ["result", "id"],
                    },
                  }
                : undefined,
            }
          : undefined,
      actions: canWrite
        ? [
            ...(warehouseCount > 1
              ? [
                  {
                    tool: "inventory_transfer_create_POST",
                    label: t("get.actions.newTransfer"),
                    data,
                    created: {
                      tool: "inventory_transfer_transferId_get_GET",
                      param: "transferId",
                      idPath: ["result", "id"],
                    },
                  },
                ]
              : []),
            {
              tool: "inventory_stock_receive_POST",
              label: t("get.actions.receiveStock"),
            },
          ]
        : [],
      links: [
        { tool: INVENTORY_STOCK_ALIAS, label: t("get.links.stock"), data },
        {
          tool: INVENTORY_TRANSFERS_ALIAS,
          label: t("get.links.transfers"),
          data,
        },
        {
          tool: INVENTORY_WAREHOUSES_ALIAS,
          label: t("get.links.warehouses"),
          data,
        },
      ],
    });
  }
}
