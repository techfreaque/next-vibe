import { describe, expect, it } from "vitest";

import { isToolDiscoverable } from "next-vibe/agent/chat/settings/tool-preferences";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { buildLibraryCatalog } from "next-vibe/help-tool/admin-catalog-model";
import { classifyAdminCatalog } from "next-vibe/help-tool/admin-classification";
import { scopeToolsPageCatalog } from "next-vibe/help-tool/jobs";
import { filterMetaForUser } from "next-vibe/help-tool/repository/meta-filter";
import { buildToolsApps } from "next-vibe/help-tool/shell/apps";
import { Platform } from "next-vibe/platforms/platforms";

import { CompanyMemberRole } from "@/companies/enum";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { endpointsMeta as de } from "@/generated/endpoints/meta/de";
import { endpointsMeta as en } from "@/generated/endpoints/meta/en";

import { BUSINESS_APP_GROUPS, businessApps, SAMPLE_DEMOS } from "./business-apps";
import { BUSINESS_DEMOS } from "./demo-data";

const owner: JwtPayloadType = {
  id: "business-story-owner",
  leadId: "business-story-lead",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const navigation = new Map(CATEGORY_REGISTRY.map(({ key, navigation: nav }) => [key, nav]));

/** The /tools launcher a company owner sees. */
function ownerLauncher(locale: "en-US" | "de-DE"): ReturnType<typeof buildToolsApps> {
  const meta = locale === "de-DE" ? de : en;
  const permitted = filterMetaForUser(
    scopeToolsPageCatalog(meta, owner, CompanyMemberRole.OWNER),
    Platform.NEXT_PAGE,
    owner,
  );
  const visibleTools = classifyAdminCatalog(permitted, CATEGORY_REGISTRY).filter((tool) =>
    isToolDiscoverable(tool, navigation.get(tool.category), "web"),
  );
  const catalog = buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: owner,
    companyId: "00000000-0000-4000-8000-000000000001",
    companyRole: CompanyMemberRole.OWNER,
    locale,
  });
  return buildToolsApps(catalog, CATEGORY_REGISTRY, locale);
}

describe("business story apps", () => {
  it.each(["en-US", "de-DE"] as const)("match the /tools launcher of a company owner (%s)", (locale) => {
    const launcher = ownerLauncher(locale);
    expect(
      businessApps(locale).map(({ key, label, icon, launcherGroup }) => ({ key, label, icon, launcherGroup })),
    ).toEqual(launcher.map(({ key, label, icon, group }) => ({ key, label, icon, launcherGroup: group })));
  });

  it("places every app in exactly one page section", () => {
    const placed = BUSINESS_APP_GROUPS.flatMap(({ apps }) => apps);
    expect(new Set(placed).size).toBe(placed.length);
    expect(placed.toSorted()).toEqual(businessApps("en-US").map(({ key }) => key).toSorted());
  });

  it("gives every app its own sample", () => {
    expect(Object.values(SAMPLE_DEMOS).toSorted()).toEqual([...BUSINESS_DEMOS].toSorted());
  });
});
