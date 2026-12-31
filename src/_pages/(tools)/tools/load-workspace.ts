import "server-only";

import { readInstallationModulePolicy } from "next-vibe/core/installation-modules/store.server";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  loadToolsWorkspace as loadWorkspace,
  type ToolsPageData as WorkspaceData,
  type ToolsWorkspaceProps,
} from "next-vibe/help-tool/shell/load-workspace";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import type { WorkspaceCompany } from "@/companies/_shared/workspace-company";
import companyCreate from "@/companies/create/definition";

export type ToolsPageData = WorkspaceData<WorkspaceCompany> & {
  firstDayAvailable: boolean;
};

export async function loadToolsWorkspace(
  props: ToolsWorkspaceProps,
): Promise<ToolsPageData> {
  const page = await loadWorkspace<WorkspaceCompany>(
    props,
    async (userId, logger) => {
      const {
        currentWorkspaceCompany,
        listCompanyIdsWithRecords,
        listWorkspaceMemberships,
      } = await import("@/companies/_shared/workspace-company.repository");
      try {
        const [memberships, withRecords] = await Promise.all([
          listWorkspaceMemberships(userId),
          listCompanyIdsWithRecords(userId),
        ]);
        const current = await currentWorkspaceCompany(userId, memberships);
        return {
          workspaceCompanies: memberships.map((company) => ({
            ...company,
            hasRecords: withRecords.has(company.id),
          })),
          workspaceCompanyId: current?.id,
        };
      } catch (error) {
        logger.warn("Unable to load workspace companies", {
          error: parseError(error).message,
        });
        return { workspaceCompanies: null };
      }
    },
  );
  if (page.user.isPublic || page.loadFailed || page.moduleDenied) {
    return { ...page, firstDayAvailable: false };
  }
  try {
    const { disabled } = await readInstallationModulePolicy();
    const { allowed: firstDayAvailable } =
      permissionsRegistry.validateEndpointAccess(
        companyCreate.POST,
        page.user,
        Platform.NEXT_PAGE,
        { disabledModules: disabled },
      );
    return { ...page, firstDayAvailable };
  } catch (error) {
    createEndpointLogger(false, page.locale).warn(
      "Unable to check First Day availability",
      parseError(error),
    );
    return { ...page, firstDayAvailable: false };
  }
}
