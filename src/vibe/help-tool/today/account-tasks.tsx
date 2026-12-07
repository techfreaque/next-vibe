"use client";

import { CORTEX_LIST_ALIAS } from "next-vibe/agent/cortex/constants";
import cortexList from "next-vibe/agent/cortex/list/definition";
import { scopedTranslation as cortexTranslation } from "next-vibe/agent/cortex/list/i18n";
import { MEDIA_HISTORY_ALIAS } from "next-vibe/agent/media-studio/history/constants";
import mediaHistory from "next-vibe/agent/media-studio/history/definition";
import { scopedTranslation as mediaTranslation } from "next-vibe/agent/media-studio/history/i18n";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import exportData, {
  USER_EXPORT_ALIAS,
} from "@/user/private/me/export/definition";
import { scopedTranslation as exportTranslation } from "@/user/private/me/export/i18n";

import { type LibraryCatalog, libraryPageHref } from "../library/schema";
import { scopedTranslation } from "./i18n";
import { getAccountTodayDestinations } from "./model";
import { canReadToday, type TodayViewer } from "./read";
import { type TodayAction, TodayActionButton, TodayPanel } from "./sections";

export function AccountTodayTasks({
  viewer,
  catalog,
}: {
  viewer: TodayViewer;
  catalog: LibraryCatalog | undefined;
}): JSX.Element | null {
  const { locale, onOpen } = viewer;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: cortexT } = cortexTranslation.scopedT(locale);
  const { t: mediaT } = mediaTranslation.scopedT(locale);
  const { t: exportT } = exportTranslation.scopedT(locale);
  const destinations = getAccountTodayDestinations(catalog?.entries ?? []);
  const actions = new Map<string, TodayAction>();

  for (const { entry, path } of destinations) {
    const label = path
      ? cortexT("get.folderNames.memories")
      : (entry.fullTitle ?? entry.title);
    const href = path ? undefined : libraryPageHref(entry, locale);
    actions.set(
      entry.route,
      href
        ? { label, href }
        : {
            label,
            onClick: (): void =>
              onOpen(entry.route, path ? { path } : undefined),
          },
    );
  }

  // These existing reads already bind to the signed-in user. Their legacy
  // directory metadata may omit self scope, so check the read grant directly.
  const selfReads = [
    {
      endpoint: mediaHistory.GET,
      route: MEDIA_HISTORY_ALIAS,
      label: mediaT("get.title"),
    },
    {
      endpoint: exportData.GET,
      route: USER_EXPORT_ALIAS,
      label: exportT("get.title"),
    },
    {
      endpoint: cortexList.GET,
      route: CORTEX_LIST_ALIAS,
      label: cortexT("get.folderNames.memories"),
      args: { path: "/memories" },
    },
  ];
  for (const { endpoint, route, label, args } of selfReads) {
    const inDirectory = destinations.some(
      ({ entry }) => entry.route === route || entry.aliases?.includes(route),
    );
    if (!inDirectory && canReadToday(endpoint, viewer)) {
      actions.set(route, { label, onClick: (): void => onOpen(route, args) });
    }
  }

  if (!actions.size) {
    return null;
  }

  return (
    <TodayPanel title={t("shortcuts")}>
      <Div className="flex min-w-0 flex-wrap gap-2">
        {[...actions].map(([route, action]) => (
          <TodayActionButton key={route} action={action} quiet />
        ))}
      </Div>
    </TodayPanel>
  );
}
