"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2 } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX, ReactNode } from "react";

import { appTileTone } from "./app-tones";
import { launcherGroupOrder, type ToolsApp } from "./apps";
import { scopedTranslation } from "./i18n";

/**
 * Home of /tools: what needs attention first (when the page passes it), then
 * one tile per app the viewer's permissions open, in sections by what the
 * work is about. Same grid for every role; permissions decide which tiles
 * exist. With a single section the heading is left out.
 */
export function ToolsAppLauncher({
  locale,
  apps,
  onOpen,
  attention,
}: {
  locale: CountryLanguage;
  apps: readonly ToolsApp[];
  onOpen: (app: ToolsApp) => void;
  /** The "needs attention" panel shown above the tiles. */
  attention?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const sections = launcherGroupOrder.flatMap((group) => {
    const groupApps = apps.filter((app) => app.group === group);
    return groupApps.length > 0 ? [{ group, apps: groupApps }] : [];
  });
  return (
    <Div
      data-tools-launcher=""
      className="flex min-h-full w-full min-w-0 flex-1 flex-col items-center justify-start bg-muted/30 px-3 py-6 sm:py-10"
    >
      <H1 className="sr-only">{t("apps")}</H1>
      <Div className="flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        {attention}
        {sections.map(({ group, apps: groupApps }) => (
          <Div
            key={group}
            data-tools-launcher-group={group}
            className="flex flex-col gap-3"
          >
            {sections.length > 1 ? (
              <Div className="flex items-center gap-3 px-1.5">
                <H2 className="m-0 border-none p-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {t(`launcherGroups.${group}`)}
                </H2>
                <Div className="h-px flex-1 bg-border" />
              </Div>
            ) : null}
            <AppGrid apps={groupApps} onOpen={onOpen} />
          </Div>
        ))}
      </Div>
    </Div>
  );
}

function AppGrid({
  apps,
  onOpen,
}: {
  apps: readonly ToolsApp[];
  onOpen: (app: ToolsApp) => void;
}): JSX.Element {
  return (
    <Div className="grid w-full grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5 sm:gap-y-5 md:grid-cols-6 lg:grid-cols-9">
      {apps.map((app) => (
        <LauncherAppTile
          key={app.key}
          app={app}
          route={app.defaultRoute}
          onOpen={() => onOpen(app)}
        />
      ))}
    </Div>
  );
}

type LauncherAppTileProps = {
  app: Pick<ToolsApp, "key" | "label" | "icon">;
} & (
  | { href: string; onOpen?: never; route?: never }
  | { href?: never; onOpen: () => void; route: string }
);

export function LauncherAppTile({
  app,
  href,
  onOpen,
  route,
}: LauncherAppTileProps): JSX.Element {
  const className =
    "group h-auto min-w-0 flex-col items-center justify-start gap-2 rounded-lg p-1.5 text-center whitespace-normal hover:bg-transparent focus-visible:ring-offset-0 [&_svg]:size-8 sm:[&_svg]:size-9";
  const content = (
    <>
      <Span
        className={cn(
          "grid size-16 place-items-center rounded-xl shadow-sm transition-transform group-hover:-translate-y-0.5 group-hover:shadow-md sm:size-[4.5rem]",
          appTileTone(app.key),
        )}
      >
        <Icon icon={app.icon} className="size-8 sm:size-9" />
      </Span>
      <Span className="line-clamp-2 min-w-0 max-w-full text-sm leading-tight font-normal text-foreground [overflow-wrap:anywhere]">
        {app.label}
      </Span>
    </>
  );

  if (href !== undefined) {
    return (
      <Button asChild variant="ghost" size="unset" className={className}>
        <Link href={href}>{content}</Link>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      data-tools-app={app.key}
      data-tools-route={route}
      className={className}
      onClick={onOpen}
    >
      {content}
    </Button>
  );
}
