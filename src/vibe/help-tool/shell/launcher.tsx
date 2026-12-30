"use client";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { type JSX, type ReactNode, useState } from "react";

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
  companySetup,
  hiddenApps,
  onSaveApps,
  savingApps,
}: {
  locale: CountryLanguage;
  apps: readonly ToolsApp[];
  /** Where a tile leads: a link, so a click before the script runs counts. */
  hrefOf: (app: ToolsApp) => string;
  onOpen: (app: ToolsApp) => void;
  /** The "needs attention" panel for the active workspace. */
  attention?: ReactNode;
  companySetup?: ReactNode;
  hiddenApps?: Readonly<Record<string, boolean>>;
  onSaveApps?: (
    changes: readonly { key: string; hidden: boolean }[],
  ) => Promise<boolean>;
  savingApps?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [choices, setChoices] = useState<ReadonlySet<string>>();
  const [saveResult, setSaveResult] = useState<"saved" | "error">();
  const isHidden = (key: string): boolean =>
    (hiddenApps?.[`apps/${key}`] ?? hiddenApps?.[getPreferredName(key)]) ===
    true;
  const shownApps = apps.filter(({ key }) => !isHidden(key));
  const displayedApps = choices ? apps : shownApps;
  const sections = launcherGroupOrder.flatMap((group) => {
    const groupApps = displayedApps.filter((app) => app.group === group);
    return groupApps.length > 0 ? [{ group, apps: groupApps }] : [];
  });
  const save = async (): Promise<void> => {
    if (!choices || !onSaveApps || savingApps) {
      return;
    }
    const changes = apps.flatMap(({ key }) => {
      const hidden = !choices.has(key);
      return hidden === isHidden(key) ? [] : [{ key, hidden }];
    });
    if (changes.length === 0 || (await onSaveApps(changes))) {
      setChoices(undefined);
      setSaveResult("saved");
    } else {
      setSaveResult("error");
    }
  };

  return (
    <Div
      data-tools-launcher=""
      className="flex min-h-full w-full min-w-0 flex-1 flex-col items-center justify-start bg-muted/30 px-3 py-6 sm:py-10"
    >
      <Div className="flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        <Div className="flex flex-wrap items-center justify-between gap-3">
          <H1 className="m-0 text-xl">
            {t(choices ? "appSelection.title" : "apps")}
          </H1>
          {!choices && (
            <Div className="flex flex-wrap gap-2">
              {companySetup}
              {onSaveApps && (
                <Button
                  type="button"
                  variant={companySetup ? "outline" : "default"}
                  onClick={() => {
                    setChoices(new Set(shownApps.map(({ key }) => key)));
                    setSaveResult(undefined);
                  }}
                >
                  {t("appSelection.title")}
                </Button>
              )}
            </Div>
          )}
        </Div>
        {choices && (
          <Div className="flex flex-col gap-3">
            <P className="text-sm text-muted-foreground">
              {t("appSelection.help")}
            </P>
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={savingApps}
                onClick={() => setChoices(new Set())}
              >
                {t("appSelection.clear")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={savingApps}
                onClick={() => setChoices(new Set(apps.map(({ key }) => key)))}
              >
                {t("appSelection.all")}
              </Button>
            </Div>
          </Div>
        )}
        {saveResult && (
          <ResultBanner
            variant={saveResult === "saved" ? "success" : "danger"}
            title={t(
              saveResult === "saved"
                ? "appSelection.saved"
                : "appSelection.error",
            )}
          />
        )}
        {!choices && attention && (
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
              !choices && group === "money" && "order-1 sm:order-0",
              !choices &&
                group !== "money" &&
                group !== "team" &&
                "order-3 sm:order-0",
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
            {choices ? (
              <Div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {groupApps.map(({ key, label }) => (
                  <Label
                    key={key}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-card px-3 py-2"
                  >
                    <Checkbox
                      checked={choices.has(key)}
                      disabled={savingApps}
                      onCheckedChange={(checked) => {
                        const next = new Set(choices);
                        if (checked) {
                          next.add(key);
                        } else {
                          next.delete(key);
                        }
                        setChoices(next);
                      }}
                    />
                    {label}
                  </Label>
                ))}
              </Div>
            ) : (
              <AppGrid apps={groupApps} hrefOf={hrefOf} onOpen={onOpen} />
            )}
          </Div>
        ))}
        {choices && (
          <Div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-background p-3">
            <Button
              type="button"
              disabled={savingApps}
              onClick={() => void save()}
            >
              {t("appSelection.save")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={savingApps}
              onClick={() => {
                setChoices(undefined);
                setSaveResult(undefined);
              }}
            >
              {t("appSelection.cancel")}
            </Button>
          </Div>
        )}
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
          neutral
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
  neutral?: boolean;
}

export function LauncherAppTile({
  app,
  href,
  onOpen,
  route,
  neutral,
}: LauncherAppTileProps): JSX.Element {
  const className =
    "group h-auto min-w-0 flex-col items-center justify-start gap-2 rounded-lg p-1.5 text-center whitespace-normal hover:bg-transparent focus-visible:ring-offset-0 [&_svg]:size-8 sm:[&_svg]:size-9";
  const content = (
    <>
      <Span
        className={cn(
          "grid size-16 place-items-center rounded-xl shadow-sm transition-transform group-hover:-translate-y-0.5 group-hover:shadow-md sm:size-[4.5rem]",
          neutral ? "border bg-card text-primary" : appTileTone(app.key),
        )}
      >
        <Icon icon={app.icon} className="size-8 sm:size-9" />
      </Span>
      <Span className="min-w-0 max-w-full text-sm leading-tight font-normal text-foreground [overflow-wrap:anywhere]">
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
