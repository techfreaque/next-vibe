"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2 } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { type ComponentType, type JSX, type ReactNode, Suspense } from "react";

import { appTileTone } from "./app-tones";
import { launcherGroupOrder, type ToolsApp } from "./apps";
import { scopedTranslation } from "./i18n";
import type {
  ToolsLauncherOptions,
  ToolsLauncherSlots,
} from "./launcher-context";

export function ToolsLauncherExtension({
  component: Component,
  ...options
}: ToolsLauncherOptions & {
  component: ComponentType<ToolsLauncherOptions>;
}): JSX.Element {
  return (
    <Suspense fallback={options.launcher()}>
      <Component {...options} />
    </Suspense>
  );
}

/**
 * Home of /tools: what needs attention first, then one tile per app the
 * viewer's permissions open, in sections by what the work is about. Same grid for every role; permissions decide which tiles
 * exist. With a single section the heading is left out.
 */
export function ToolsAppLauncher({
  locale,
  visibleApps,
  hrefOf,
  onOpen,
  addAppsHref,
  onAddApps,
  attention,
  notice,
  guide,
}: {
  locale: CountryLanguage;
  visibleApps: readonly ToolsApp[];
  /** Where a tile leads: a link, so a click before the script runs counts. */
  hrefOf: (app: ToolsApp) => string;
  onOpen: (app: ToolsApp) => void;
  /** Where apps are added and removed. Left out where nothing can be saved. */
  addAppsHref?: string;
  onAddApps: () => void;
  /** The "needs attention" panel shown above the tiles. */
  attention?: ReactNode;
} & ToolsLauncherSlots): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const sections = launcherGroupOrder.flatMap((group) => {
    const groupApps = visibleApps.filter((app) => app.group === group);
    return groupApps.length > 0 ? [{ group, apps: groupApps }] : [];
  });
  const lastTiles = (
    <>
      {addAppsHref && (
        <LauncherTile
          href={addAppsHref}
          onOpen={onAddApps}
          label={t("addApps")}
        >
          <QuietTile>
            <Plus />
          </QuietTile>
        </LauncherTile>
      )}
      {guide && (
        <LauncherTile
          href={guide.href}
          onOpen={guide.onOpen}
          label={guide.label}
        >
          <QuietTile>
            <Icon icon={guide.icon} />
          </QuietTile>
        </LauncherTile>
      )}
    </>
  );
  return (
    <Div
      data-tools-launcher=""
      className="flex min-h-full w-full min-w-0 shrink-0 grow flex-col items-center justify-start bg-muted/30 px-3 py-6 sm:py-10"
    >
      <Div className="flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        <H1 className="sr-only">{t("apps")}</H1>
        {notice}
        {attention}
        {sections.map(({ group, apps: groupApps }, index) => (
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
            <AppGrid apps={groupApps} hrefOf={hrefOf} onOpen={onOpen}>
              {index === sections.length - 1 && lastTiles}
            </AppGrid>
          </Div>
        ))}
        {sections.length === 0 && (
          <AppGrid apps={[]} hrefOf={hrefOf} onOpen={onOpen}>
            {lastTiles}
          </AppGrid>
        )}
      </Div>
    </Div>
  );
}

/** The picture of a tile that is no app. */
function QuietTile({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Span className="grid size-16 place-items-center rounded-xl border border-dashed text-muted-foreground transition-colors group-hover:border-foreground/40 group-hover:text-foreground sm:size-[4.5rem]">
      {children}
    </Span>
  );
}

/** A quiet text link on the start page: it never competes with the apps. */
export function LauncherLink(props: {
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Button
      {...props}
      type="button"
      variant="link"
      size="unset"
      className="min-h-11 font-normal text-muted-foreground underline decoration-border hover:text-foreground sm:min-h-8"
    />
  );
}

function AppGrid({
  apps,
  hrefOf,
  onOpen,
  children,
}: {
  apps: readonly ToolsApp[];
  hrefOf: (app: ToolsApp) => string;
  onOpen: (app: ToolsApp) => void;
  /** Tiles after the last app. */
  children?: ReactNode;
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
      {children}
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
  return (
    <LauncherTile
      href={href}
      onOpen={onOpen}
      label={app.label}
      dataAttributes={
        route === undefined
          ? undefined
          : { "data-tools-app": app.key, "data-tools-route": route }
      }
    >
      <Span
        className={cn(
          "grid size-16 place-items-center rounded-xl shadow-sm transition-transform group-hover:-translate-y-0.5 group-hover:shadow-md sm:size-[4.5rem]",
          appTileTone(app.key),
        )}
      >
        <Icon icon={app.icon} className="size-8 sm:size-9" />
      </Span>
    </LauncherTile>
  );
}

/** One place of the grid: a picture with its name below. */
function LauncherTile({
  href,
  onOpen,
  label,
  dataAttributes,
  children,
}: {
  href: string;
  onOpen?: () => void;
  label: string;
  dataAttributes?: Record<`data-${string}`, string>;
  children: ReactNode;
}): JSX.Element {
  return (
    <Button
      asChild
      variant="ghost"
      size="unset"
      className="group h-auto min-w-0 flex-col items-center justify-start gap-2 rounded-lg p-1.5 text-center whitespace-normal hover:bg-transparent focus-visible:ring-offset-0 [&_svg]:size-8 sm:[&_svg]:size-9"
    >
      <Link href={href} onNavigate={onOpen} dataAttributes={dataAttributes}>
        {children}
        <Span className="min-w-0 max-w-full text-sm leading-tight font-normal text-foreground [overflow-wrap:anywhere]">
          {label}
        </Span>
      </Link>
    </Button>
  );
}
