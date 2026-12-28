import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import {
  loadToolsWorkspace as loadWorkspace,
  type ToolsPageData as WorkspaceData,
  type ToolsWorkspaceProps,
} from "next-vibe/help-tool/shell/load-workspace";
import { cookies } from "next-vibe/ui/lib/headers";

import {
  readWorkspaceCompanyCookie,
  resolveWorkspaceCompany,
  WORKSPACE_COMPANY_COOKIE,
  type WorkspaceCompany,
  workspaceCompanyCookieName,
} from "@/companies/_shared/workspace-company";
import { DEMO_COMPANY_NAME } from "@/companies/demo-company";
export type ToolsPageData = WorkspaceData<WorkspaceCompany>;

export function loadToolsWorkspace(
  props: ToolsWorkspaceProps,
): Promise<ToolsPageData> {
  return loadWorkspace<WorkspaceCompany>(props, async (userId, logger) => {
    const workspace = await Promise.all([
      import("@/companies/_shared/workspace-company.repository").then(
        ({ listWorkspaceMemberships }) => listWorkspaceMemberships(userId),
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

    const [workspaceCompanies, savedCompanyId] = workspace ?? [null, undefined];

    const preferredCompanyId =
      savedCompanyId ??
      (coreEnv.NODE_ENV === Environment.DEVELOPMENT
        ? workspaceCompanies?.find(({ name }) => name === DEMO_COMPANY_NAME)?.id
        : undefined);
    const workspaceCompanyId = resolveWorkspaceCompany(
      workspaceCompanies ?? [],
      preferredCompanyId,
    )?.id;
    return { workspaceCompanies, workspaceCompanyId };
  });
}
