import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { scopedTranslation as productCreateTranslation } from "@/products/catalog/create/i18n";
import { ProductType } from "@/products/enum";

import { warehouses } from "../db";
import { INVENTORY_REPLENISHMENT_ALIAS } from "../replenishment/constants";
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
    const canCreateProduct =
      member?.role === CompanyMemberRole.OWNER ||
      member?.role === CompanyMemberRole.ADMIN;
    const activeWarehouses = member
      ? await db
          .select({ id: warehouses.id, isDefault: warehouses.isDefault })
          .from(warehouses)
          .where(
            and(
              eq(warehouses.companyId, member.companyId),
              eq(warehouses.isActive, true),
            ),
          )
          .orderBy(desc(warehouses.isDefault), asc(warehouses.id))
          .limit(2)
      : [];
    const firstWarehouse = activeWarehouses[0];
    const openingWarehouseId =
      firstWarehouse?.isDefault || activeWarehouses.length === 1
        ? firstWarehouse?.id
        : undefined;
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
        : activeWarehouses.length === 0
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
      actions: [
        {
          tool: INVENTORY_STOCK_ALIAS,
          label: t("get.links.stock"),
          data,
        },
        {
          tool: INVENTORY_REPLENISHMENT_ALIAS,
          label: t("get.actions.reorder"),
          data,
        },
        ...(canWrite
          ? [
              ...(activeWarehouses.length > 1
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
          : []),
        ...(canCreateProduct
          ? [
              {
                tool: "products_catalog_create_POST",
                label: t("get.actions.createProduct"),
                data: {
                  details: {
                    companyId: member.companyId,
                    ...(openingWarehouseId && { openingWarehouseId }),
                    type: ProductType.PHYSICAL,
                    unit: productCreateTranslation
                      .scopedT(locale)
                      .t("opening.piece"),
                  },
                },
              },
            ]
          : []),
      ],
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
