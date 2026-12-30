"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ToolsLauncherContext } from "next-vibe/help-tool/shell/launcher-context";
import {
  ToolsPageClient as ToolsWorkspace,
  type ToolsPublicEntry,
  ToolsSignedOut as SignedOut,
} from "next-vibe/help-tool/shell/workspace";
import {
  usePathname,
  useSearchParams,
} from "next-vibe/ui/hooks/use-navigation";
import { type ComponentProps, type JSX, lazy, useState } from "react";

import type { WorkspaceCompany } from "@/companies/_shared/workspace-company";
import { WorkspaceCompanyProvider } from "@/companies/_shared/workspace-company-provider";
import { authPageHref } from "@/user/public/login/callback-url";

const FirstDayLauncher = lazy(() =>
  import("@/companies/first-day/launcher").then((module) => ({
    default: module.FirstDayLauncher,
  })),
);

export function ToolsSignedOut({
  locale,
  publicEntries,
}: {
  locale: CountryLanguage;
  publicEntries?: readonly ToolsPublicEntry[];
}): JSX.Element {
  const pathname = usePathname();
  const search = useSearchParams()?.toString();
  const callbackUrl = search ? `${pathname}?${search}` : pathname;
  return (
    <SignedOut
      locale={locale}
      publicEntries={publicEntries}
      signInPath={authPageHref(locale, "login", callbackUrl)}
    />
  );
}

export function ToolsPageClient({
  workspaceCompanies,
  ...workspace
}: ComponentProps<typeof ToolsWorkspace> & {
  workspaceCompanies: readonly WorkspaceCompany[] | null;
}): JSX.Element {
  const [guidedCompanyId, setGuidedCompanyId] = useState<string>();
  return (
    <WorkspaceCompanyProvider
      key={workspace.user.id}
      userId={workspace.user.id}
      companies={workspaceCompanies}
      initialCompanyId={workspace.workspaceCompanyId}
    >
      <ToolsLauncherContext.Provider
        value={{
          Component: FirstDayLauncher,
          companyId: guidedCompanyId,
          onCompanyScope: setGuidedCompanyId,
        }}
      >
        <ToolsWorkspace {...workspace} />
      </ToolsLauncherContext.Provider>
    </WorkspaceCompanyProvider>
  );
}
