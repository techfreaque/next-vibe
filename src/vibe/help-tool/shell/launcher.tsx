"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2 } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";

import { appTileTone } from "./app-tones";
import type { ToolsApp } from "./apps";
import { scopedTranslation } from "./i18n";

/**
 * Home of /tools: one tile per app the viewer's permissions open, nothing
 * else. Same grid for every role; permissions decide which tiles exist.
 */
export function ToolsAppLauncher({
  locale,
  apps,
  onOpen,
}: {
  locale: CountryLanguage;
  apps: readonly ToolsApp[];
  onOpen: (app: ToolsApp) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const businessApps = apps.filter(({ admin }) => !admin);
  const adminApps = apps.filter(({ admin }) => admin);
  return (
    <Div
      data-tools-launcher=""
      className="flex min-h-full w-full min-w-0 flex-1 flex-col items-center justify-start bg-muted/30 px-3 py-8 sm:justify-center-safe sm:py-12"
    >
      <H1 className="sr-only">{t("apps")}</H1>
      <Div className="flex w-full max-w-4xl flex-col gap-8 sm:gap-10">
        <AppGrid apps={businessApps} onOpen={onOpen} />
        {adminApps.length > 0 ? (
          <Div className="flex flex-col gap-4">
            <Div className="flex items-center gap-3 px-1.5">
              <H2 className="m-0 border-none p-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("platformApps")}
              </H2>
              <Div className="h-px flex-1 bg-border" />
            </Div>
            <AppGrid apps={adminApps} onOpen={onOpen} />
          </Div>
        ) : null}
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
    <Div className="grid w-full grid-cols-3 gap-x-2 gap-y-6 sm:grid-cols-4 sm:gap-y-8 md:grid-cols-5 lg:grid-cols-7">
      {apps.map((app) => (
        <Button
          key={app.key}
          type="button"
          variant="ghost"
          size="unset"
          data-tools-app={app.key}
          data-tools-route={app.defaultRoute}
          className="group h-auto min-w-0 flex-col items-center justify-start gap-2 rounded-lg p-1.5 text-center whitespace-normal hover:bg-transparent focus-visible:ring-offset-0 [&_svg]:size-8 sm:[&_svg]:size-9"
          onClick={() => onOpen(app)}
        >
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
        </Button>
      ))}
    </Div>
  );
}
