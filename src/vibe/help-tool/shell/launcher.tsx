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
 * Home of /tools: what needs attention and one tile per permitted app, in sections by what the
 * work is about. Same grid for every role; permissions decide which tiles
 * exist. With a single section the heading is left out.
 */
export function ToolsAppLauncher({
  locale,
  apps,
  hrefOf,
  onOpen,
  attention,
}: {
  locale: CountryLanguage;
  apps: readonly ToolsApp[];
  /** Where a tile leads: a link, so a click before the script runs counts. */
  hrefOf: (app: ToolsApp) => string;
  onOpen: (app: ToolsApp) => void;
  /** The "needs attention" panel for the active workspace. */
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
        {attention && (
          <Div
            className={
              sections.some(({ group }) => group === "money")
                ? "order-2 sm:order-0"
                : undefined
            }
          >
            {attention}
          </Div>
        )}
        {sections.map(({ group, apps: groupApps }) => (
          <Div
            key={group}
            data-tools-launcher-group={group}
            className={cn(
              "flex flex-col gap-3",
              group === "money" && "order-1 sm:order-0",
              group !== "money" && group !== "team" && "order-3 sm:order-0",
            )}
          >
            {sections.length > 1 ? (
              <Div className="flex items-center gap-3 px-1.5">
                <H2 className="m-0 border-none p-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {t(`launcherGroups.${group}`)}
                </H2>
                <Div className="h-px flex-1 bg-border" />
              </Div>
            ) : null}
            <AppGrid apps={groupApps} hrefOf={hrefOf} onOpen={onOpen} />
          </Div>
        ))}
      </Div>
    </Div>
  );
}

function AppGrid({
  apps,
  hrefOf,
  onOpen,
}: {
  apps: readonly ToolsApp[];
  hrefOf: (app: ToolsApp) => string;
  onOpen: (app: ToolsApp) => void;
}): JSX.Element {
  return (
    <Div className="grid w-full grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5 sm:gap-y-5 md:grid-cols-6 lg:grid-cols-9">
      {apps.map((app) => (
        <LauncherAppTile
          key={app.key}
          app={app}
          href={hrefOf(app)}
          route={app.defaultRoute}
          onOpen={() => onOpen(app)}
        />
      ))}
    </Div>
  );
}

interface LauncherAppTileProps {
  app: Pick<ToolsApp, "key" | "label" | "icon">;
  href: string;
  /** Opens the app inside the page that shows the tile. */
  onOpen?: () => void;
  route?: string;
}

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

  return (
    <Button asChild variant="ghost" size="unset" className={className}>
      <Link
        href={href}
        onNavigate={onOpen}
        dataAttributes={
          route === undefined
            ? undefined
            : { "data-tools-app": app.key, "data-tools-route": route }
        }
      >
        {content}
      </Link>
    </Button>
  );
}
