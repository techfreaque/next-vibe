import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { readInstallationModulePolicy } from "next-vibe/core/installation-modules/store.server";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import {
  loadToolsWorkspace as loadWorkspace,
  type ToolsPageData as WorkspaceData,
  type ToolsWorkspaceProps,
} from "next-vibe/help-tool/shell/load-workspace";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { cookies } from "next-vibe/ui/lib/headers";

import {
  readWorkspaceCompanyCookie,
  resolveWorkspaceCompany,
  WORKSPACE_COMPANY_COOKIE,
  type WorkspaceCompany,
  workspaceCompanyCookieName,
} from "@/companies/_shared/workspace-company";
import companyCreate from "@/companies/create/definition";
import { DEMO_COMPANY_NAME } from "@/companies/demo-company";
export type ToolsPageData = WorkspaceData<WorkspaceCompany> & {
  firstDayAvailable: boolean;
};

export async function loadToolsWorkspace(
  props: ToolsWorkspaceProps,
): Promise<ToolsPageData> {
  const page = await loadWorkspace<WorkspaceCompany>(
    props,
    async (userId, logger) => {
      const workspace = await Promise.all([
        import("@/companies/_shared/workspace-company.repository").then(
          async ({ listCompanyIdsWithRecords, listWorkspaceMemberships }) => {
            const [memberships, withRecords] = await Promise.all([
              listWorkspaceMemberships(userId),
              listCompanyIdsWithRecords(userId),
            ]);
            return memberships.map((company) => ({
              ...company,
              hasRecords: withRecords.has(company.id),
            }));
          },
        ),
        cookies().then(
          (store) =>
            store.get(workspaceCompanyCookieName(userId))?.value ??
            readWorkspaceCompanyCookie(
              store.get(WORKSPACE_COMPANY_COOKIE)?.value,
              userId,
            ),
        ),
      ]).catch((error: Error) => {
        logger.warn("Unable to load workspace companies", {
          error: parseError(error).message,
        });
        return null;
      });

      const [workspaceCompanies, savedCompanyId] = workspace ?? [
        null,
        undefined,
      ];

      const preferredCompanyId =
        savedCompanyId ??
        (coreEnv.NODE_ENV === Environment.DEVELOPMENT
          ? workspaceCompanies?.find(({ name }) => name === DEMO_COMPANY_NAME)
              ?.id
          : undefined);
      const workspaceCompanyId = resolveWorkspaceCompany(
        workspaceCompanies ?? [],
        preferredCompanyId,
      )?.id;
      return { workspaceCompanies, workspaceCompanyId };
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
