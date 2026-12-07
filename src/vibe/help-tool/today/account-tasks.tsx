"use client";

import { scopedTranslation as cortexTranslation } from "next-vibe/agent/cortex/list/i18n";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { type LibraryCatalog, libraryPageHref } from "../library/schema";
import { scopedTranslation } from "./i18n";
import { getAccountTodayDestinations } from "./model";
import type { TodayViewer } from "./read";
import { type TodayAction, TodayActionButton, TodayPanel } from "./sections";

export function AccountTodayTasks({
  viewer,
  catalog,
}: {
  viewer: TodayViewer;
  catalog: LibraryCatalog | undefined;
}): JSX.Element | null {
  const { locale, onOpen } = viewer;
  const destinations = getAccountTodayDestinations(catalog?.entries ?? []);
  if (!destinations.length) {
    return null;
  }

  const { t } = scopedTranslation.scopedT(locale);
  const { t: cortexT } = cortexTranslation.scopedT(locale);
  return (
    <TodayPanel title={t("shortcuts")}>
      <Div className="flex min-w-0 flex-wrap gap-2">
        {destinations.map(({ entry, path }) => {
          const label = path
            ? cortexT("get.folderNames.memories")
            : (entry.fullTitle ?? entry.title);
          const href = path ? undefined : libraryPageHref(entry, locale);
          const action: TodayAction = href
            ? { label, href }
            : {
                label,
                onClick: () => onOpen(entry.route, path ? { path } : undefined),
              };
          return <TodayActionButton key={entry.route} action={action} quiet />;
        })}
      </Div>
    </TodayPanel>
  );
}
