import "server-only";

import { isToolDiscoverable } from "next-vibe/agent/chat/settings/tool-preferences";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { buildLibraryCatalog } from "next-vibe/help-tool/admin-catalog-model";
import { classifyAdminCatalog } from "next-vibe/help-tool/admin-classification";
import { scopeToolsPageCatalog } from "next-vibe/help-tool/jobs";
import { filterMetaForUser } from "next-vibe/help-tool/repository/meta-filter";
import { buildToolsApps, type ToolsApp } from "next-vibe/help-tool/shell/apps";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { loadShownEndpointsMeta } from "@/generated/endpoints/meta/shown";

import { CompanyMemberRole } from "./enum";

/** Nobody real: public pages show what the owner of a new company would see. */
const OWNER: JwtPayloadType = {
  id: "00000000-0000-4000-8000-000000000000",
  leadId: "00000000-0000-4000-8000-000000000000",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const COMPANY_ID = "00000000-0000-4000-8000-000000000001";

/** The /tools launcher of a company owner, for the public pages: every app the site presents. */
export async function companyOwnerApps(
  locale: CountryLanguage,
): Promise<readonly ToolsApp[]> {
  const { endpointsMeta } = await loadShownEndpointsMeta(
    getLanguageFromLocale(locale),
  );
  const navigation = new Map(
    CATEGORY_REGISTRY.map((category) => [category.key, category.navigation]),
  );
  const visibleTools = classifyAdminCatalog(
    filterMetaForUser(
      scopeToolsPageCatalog(endpointsMeta, OWNER, CompanyMemberRole.OWNER),
      Platform.NEXT_PAGE,
      OWNER,
    ),
    CATEGORY_REGISTRY,
  ).filter((tool) =>
    isToolDiscoverable(tool, navigation.get(tool.category), "web"),
  );
  const catalog = buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: OWNER,
    companyId: COMPANY_ID,
    companyRole: CompanyMemberRole.OWNER,
    locale,
  });
  return buildToolsApps(catalog, CATEGORY_REGISTRY, locale);
}
