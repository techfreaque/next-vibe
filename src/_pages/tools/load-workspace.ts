/** Loader of the tools workspace, shared by /tools and /tools/[...toolPath]. */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { InstallationModuleId } from "next-vibe/core/installation-modules/catalog";
import { readInstallationModulePolicy } from "next-vibe/core/installation-modules/store.server";
import { resolveEndpointAccessDenial } from "next-vibe/core/permissions/denial-message";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import type { HelpGetResponseOutput } from "next-vibe/help-tool/definition";
import type { HelpGetRequestInput } from "next-vibe/help-tool/definition";
import { resolveToolsRouteName } from "next-vibe/help-tool/route-access";
import { parseToolsPageState } from "next-vibe/help-tool/shell/initial-state";
import type {
  JwtPayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { cookies } from "next-vibe/ui/lib/headers";
import { redirect } from "next-vibe/ui/lib/redirect";

import {
  readWorkspaceCompanyCookie,
  resolveWorkspaceCompany,
  WORKSPACE_COMPANY_COOKIE,
  type WorkspaceCompany,
  workspaceCompanyCookieName,
} from "@/companies/_shared/workspace-company";
import { DEMO_COMPANY_NAME } from "@/companies/demo-company";
import { featuredPublicTools } from "@/generated/endpoints/meta/featured-public-tools";

import type { ToolsPublicEntry } from "./page-client";

export interface ToolsPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  initialHelpData: HelpGetResponseOutput | null;
  workspaceCompanies: WorkspaceCompany[] | null;
  workspaceCompanyId?: string;
  toolPath?: string;
  publicEntries?: ToolsPublicEntry[];
  initialState: Partial<HelpGetRequestInput>;
  /** The session could not be resolved: render a recovery page, never raw JSON. */
  loadFailed?: boolean;
  moduleDenied?: string;
}

async function loadPublicEntries(
  locale: CountryLanguage,
  user: JWTPublicPayloadType,
  disabledModules: ReadonlySet<InstallationModuleId>,
): Promise<ToolsPublicEntry[]> {
  const language = getLanguageFromLocale(locale);
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");
  const entries = await Promise.all(
    featuredPublicTools.map(async (entry) => {
      const definition =
        disabledModules.size === 0 ? null : await getEndpoint(entry.alias);
      const access = permissionsRegistry.validateEndpointAccess(
        definition ?? { allowedRoles: entry.allowedRoles },
        user,
        Platform.NEXT_PAGE,
        { disabledModules },
      );
      return access.allowed
        ? { path: entry.path, title: entry.titles[language] }
        : null;
    }),
  );
  return entries.filter((entry) => entry !== null);
}

interface ToolsWorkspaceProps {
  params: Promise<{ locale: CountryLanguage; toolPath?: string[] }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function loadToolsWorkspace({
  params,
  searchParams,
}: ToolsWorkspaceProps): Promise<ToolsPageData> {
  const [{ locale, toolPath }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  const search = {
    get: (name: string): string | null => {
      const value = query?.[name];
      const first = Array.isArray(value) ? value[0] : value;
      return first ?? null;
    },
  };
  const logger = createEndpointLogger(false, locale);

  const { AuthRepository } = await import("next-vibe/identity/auth/repository");
  const auth = await AuthRepository.getAuthMinimalUser(
    [
      UserRole.PUBLIC,
      UserRole.CUSTOMER,
      UserRole.PARTNER_ADMIN,
      UserRole.PARTNER_EMPLOYEE,
      UserRole.ADMIN,
    ],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  ).then(
    (resolved) => ({ user: resolved, failed: false }),
    (error: Error) => {
      logger.error("Unable to resolve the tools page session", {
        error: parseError(error).message,
      });
      return { user: AuthRepository.anonymousPublicUser(), failed: true };
    },
  );
  const { user } = auth;
  const resolvedToolPath = toolPath?.join("/");
  const directState = parseToolsPageState(search, user, resolvedToolPath);
  const lookup =
    resolvedToolPath && !directState.instanceId
      ? resolveToolsRouteName(resolvedToolPath)
      : undefined;
  const policy =
    !auth.failed && (lookup || user.isPublic)
      ? await readInstallationModulePolicy()
      : undefined;
  if (lookup && policy && policy.disabled.size > 0) {
    const { getEndpoint } = await import("@/generated/endpoints/endpoint");
    const definition = await getEndpoint(lookup);
    if (definition) {
      const access = permissionsRegistry.validateEndpointAccess(
        definition,
        user,
        Platform.NEXT_PAGE,
        { disabledModules: policy.disabled },
      );
      if (
        !access.allowed &&
        access.denial.cause === "installationModuleDisabled"
      ) {
        return {
          locale,
          user,
          platform: Platform.NEXT_PAGE,
          workspaceCompanies: null,
          initialHelpData: null,
          initialState: {},
          moduleDenied: resolveEndpointAccessDenial(access.denial, locale)
            .message,
        };
      }
    }
  }

  if (user.isPublic) {
    const publicPage =
      lookup && !auth.failed
        ? featuredPublicTools.find(
            ({ alias }) => resolveToolsRouteName(alias) === lookup,
          )
        : undefined;
    if (
      publicPage &&
      permissionsRegistry.validateEndpointAccess(
        { allowedRoles: publicPage.allowedRoles },
        user,
        Platform.NEXT_PAGE,
      ).allowed
    ) {
      redirect(`/${locale}/${publicPage.path}`);
    }
    const publicEntries =
      auth.failed || resolvedToolPath || !policy
        ? undefined
        : await loadPublicEntries(locale, user, policy.disabled);
    return {
      locale,
      user,
      workspaceCompanies: null,
      toolPath: resolvedToolPath,
      publicEntries,
      platform: Platform.NEXT_PAGE,
      initialHelpData: null,
      initialState: directState,
      loadFailed: auth.failed,
    };
  }

  const workspace = await Promise.all([
    import("@/companies/_shared/workspace-company.repository").then(
      ({ listWorkspaceMemberships }) => listWorkspaceMemberships(user.id),
    ),
    cookies().then(
      (store) =>
        store.get(workspaceCompanyCookieName(user.id))?.value ??
        readWorkspaceCompanyCookie(
          store.get(WORKSPACE_COMPANY_COOKIE)?.value,
          user.id,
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
  const initialState = parseToolsPageState(
    search,
    user,
    resolvedToolPath,
    workspaceCompanyId,
  );
  const initialHelpData = await import("next-vibe/help-tool/repository")
    .then(({ HelpRepository }) =>
      HelpRepository.getTools(
        {
          ...initialState,
          page: initialState.page,
          pageSize: initialState.pageSize,
        },
        user,
        locale,
        Platform.NEXT_PAGE,
        logger,
      ),
    )
    .then((catalog) => (catalog.success ? catalog.data : null))
    .catch((error: Error) => {
      logger.error("Unable to load the tools catalog", parseError(error));
      return null;
    });
  return {
    locale,
    user,
    workspaceCompanies,
    workspaceCompanyId,
    toolPath: resolvedToolPath,
    platform: Platform.NEXT_PAGE,
    initialHelpData,
    initialState,
  };
}
