export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { NOINDEX_FOLLOW_ROBOTS } from "next-vibe/core/i18n/core/metadata";
import { ToolsLoadError } from "next-vibe/help-tool/shell/load-error";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import type { JSX } from "react";

import type { ToolsPageData } from "./load-workspace";
import { loadToolsWorkspace } from "./load-workspace";
import { ToolsPageClient, ToolsSignedOut } from "./page-client";

export function generateMetadata(): { robots: typeof NOINDEX_FOLLOW_ROBOTS } {
  return { robots: NOINDEX_FOLLOW_ROBOTS };
}

export interface ToolsPageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function tanstackLoader({
  params,
  searchParams,
}: ToolsPageProps): Promise<ToolsPageData> {
  return loadToolsWorkspace({ params, searchParams });
}

export function TanstackPage({
  locale,
  user,
  platform,
  initialHelpData,
  workspaceCompanies,
  workspaceCompanyId,
  toolPath,
  publicEntries,
  initialState,
  loadFailed,
  moduleDenied,
  firstDayAvailable,
}: ToolsPageData): JSX.Element {
  if (loadFailed) {
    return <ToolsLoadError locale={locale} />;
  }
  if (moduleDenied) {
    return <EmptyBlock size="page" title={moduleDenied} />;
  }
  if (user.isPublic) {
    return <ToolsSignedOut locale={locale} publicEntries={publicEntries} />;
  }
  return (
    <ToolsPageClient
      locale={locale}
      user={user}
      platform={platform}
      initialHelpData={initialHelpData}
      workspaceCompanies={workspaceCompanies}
      workspaceCompanyId={workspaceCompanyId}
      firstDayAvailable={firstDayAvailable}
      toolPath={toolPath}
      serverState={initialState}
    />
  );
}

export default async function ToolsPage(
  props: ToolsPageProps,
): Promise<JSX.Element> {
  const data = await tanstackLoader(props);
  return <TanstackPage {...data} />;
}
