"use client";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Summary } from "next-vibe/ui/components/summary";
import { Switch } from "next-vibe/ui/components/switch";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, useId, useState } from "react";

import type { ToolsApp } from "./apps";
import { scopedTranslation } from "./i18n";

export interface LauncherAppPreferences {
  apps: readonly ToolsApp[];
  hiddenApps?: Readonly<Record<string, boolean>>;
  onSaveApps?: (
    changes: readonly { key: string; hidden: boolean }[],
  ) => Promise<boolean>;
  savingApps?: boolean;
}

export function isLauncherAppHidden(
  hiddenApps: LauncherAppPreferences["hiddenApps"],
  key: string,
): boolean {
  return (
    (hiddenApps?.[`apps/${key}`] ?? hiddenApps?.[getPreferredName(key)]) ===
    true
  );
}

export function AppSelection({
  locale,
  apps,
  hiddenApps,
  onSaveApps,
  savingApps,
  onSaved,
  onCancel,
  more,
  primaryRoutes,
}: LauncherAppPreferences & {
  locale: CountryLanguage;
  onSaved: () => void;
  onCancel?: () => void;
  more?: string;
  primaryRoutes?: readonly string[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const id = useId();
  const [choices, setChoices] = useState(
    () =>
      new Set(
        apps
          .filter(({ key }) => !isLauncherAppHidden(hiddenApps, key))
          .map(({ key }) => key),
      ),
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = saving || savingApps;
  const save = async (): Promise<void> => {
    if (!onSaveApps || busy) {
      return;
    }
    const changes = apps.flatMap(({ key }) => {
      const hidden = !choices.has(key);
      return hidden === isLauncherAppHidden(hiddenApps, key)
        ? []
        : [{ key, hidden }];
    });
    setSaving(true);
    setFailed(false);
    try {
      if (changes.length === 0 || (await onSaveApps(changes))) {
        onSaved();
      } else {
        setFailed(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const rows = (items: readonly ToolsApp[]): JSX.Element => (
    <Div className="divide-y rounded-md border">
      {items.map(({ key, label }) => (
        <Div key={key} className="flex items-center justify-between gap-3 pr-3">
          <Label
            htmlFor={`${id}-${key}`}
            className="flex min-h-11 flex-1 cursor-pointer items-center py-2 pl-3"
          >
            {label}
          </Label>
          <Switch
            id={`${id}-${key}`}
            checked={choices.has(key)}
            disabled={busy}
            onCheckedChange={(checked) => {
              setChoices((current) => {
                const next = new Set(current);
                if (checked) {
                  next.add(key);
                } else {
                  next.delete(key);
                }
                return next;
              });
            }}
          />
        </Div>
      ))}
    </Div>
  );
  const main = primaryRoutes
    ? apps.filter(({ defaultRoute, routes }) =>
        primaryRoutes.some(
          (route) => route === defaultRoute || routes.has(route),
        ),
      )
    : apps;
  const additional = apps.filter((app) => !main.includes(app));

  return (
    <Div className="flex flex-col gap-3">
      <P className="text-sm text-muted-foreground">{t("appSelection.help")}</P>
      <Div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => setChoices(new Set())}
        >
          {t("appSelection.clear")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => setChoices(new Set(apps.map(({ key }) => key)))}
        >
          {t("appSelection.all")}
        </Button>
      </Div>
      {rows(main)}
      {more && additional.length > 0 && (
        <Details>
          <Summary className="cursor-pointer py-2 text-sm font-medium">
            {more}
          </Summary>
          {rows(additional)}
        </Details>
      )}
      {failed && (
        <ResultBanner variant="danger" title={t("appSelection.error")} />
      )}
      <Div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-background py-3">
        <Button
          type="button"
          disabled={busy || !onSaveApps}
          onClick={() => void save()}
        >
          {t("appSelection.save")}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={onCancel}
          >
            {t("appSelection.cancel")}
          </Button>
        )}
      </Div>
    </Div>
  );
}
