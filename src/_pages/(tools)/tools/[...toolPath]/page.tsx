/** Tool pages use the same permission-filtered workspace as the index. */

export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import type { ToolsPageData } from "../load-workspace";
import { loadToolsWorkspace } from "../load-workspace";
import { TanstackPage, type ToolsPageProps } from "../page";

interface Props {
  params: Promise<{ locale: CountryLanguage; toolPath: string[] }>;
  searchParams?: ToolsPageProps["searchParams"];
}

export { TanstackPage };

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<ToolsPageData> {
  return loadToolsWorkspace({ params, searchParams });
}

export default async function ToolDetailPage(
  props: Props,
): Promise<JSX.Element> {
  const data = await tanstackLoader(props);
  return <TanstackPage {...data} />;
}
