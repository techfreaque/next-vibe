"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { H3, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import type { JSX } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { scopedTranslation as moduleTranslation } from "../../core/installation-modules/i18n";
import type { AppActions } from "./actions";
import type { AppCard, AppsResponse } from "./definition";
import { scopedTranslation } from "./i18n";
import { alsoSwitched } from "./module-effects";
import { AppTile } from "./tile";

/** An opened app card: what is in it, and everything one can do with it. */
export function AppDialog({
  app,
  data,
  locale,
  actions: { busy, error, switchModules },
  onAdd,
  onRemove,
  onClose,
}: {
  app: AppCard;
  data: AppsResponse;
  locale: CountryLanguage;
  actions: AppActions;
  onAdd: () => void;
  onRemove: () => void;
  onClose: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: moduleT } = moduleTranslation.scopedT(locale);
  const { module, state } = app;
  const off = state === "off";
  const also = module
    ? alsoSwitched(data, [module], off, [app.key])
        .map(({ name }) => name)
        .join(", ")
    : "";
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent startOnDialog className="max-h-dvh overflow-y-auto">
        <DialogHeader className="flex-row items-center gap-3 space-y-0 pr-6 text-left">
          <AppTile app={app} />
          <DialogTitle className="text-xl">{app.name}</DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-base text-foreground">
          {app.line}
        </DialogDescription>
        {app.pages.length > 0 && (
          <Div className="flex flex-col gap-2">
            <H3 className="m-0 text-sm font-medium">{t("contains")}</H3>
            <Ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
              {app.pages.map((page) => (
                <Li
                  key={page}
                  className="m-0 rounded bg-muted px-2 py-0.5 text-sm text-muted-foreground"
                >
                  {page}
                </Li>
              ))}
            </Ul>
          </Div>
        )}
        {(off || app.path) && (
          <P className="text-sm text-muted-foreground">
            {off ? t("switchOnHelp") : t("onlyYou")}
          </P>
        )}
        {off && also && (
          <P className="text-sm text-muted-foreground">
            {t("switchOnAlso", { names: also })}
          </P>
        )}
        {error && (
          <P role="alert" className="text-sm text-destructive">
            {error}
          </P>
        )}
        <Div className="flex flex-wrap gap-2">
          {state === "mine" && app.path && (
            <>
              <Button asChild>
                <Link href={`/${locale}${app.path}`}>{t("open")}</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={onRemove}
              >
                {t("remove")}
              </Button>
            </>
          )}
          {state !== "mine" && (
            <Button type="button" disabled={busy} onClick={onAdd}>
              {t("add")}
            </Button>
          )}
        </Div>
        {data.modules && !off && (
          <Div className="flex flex-col items-start gap-2 border-t pt-4">
            <H3 className="m-0 text-sm font-medium">{t("installation")}</H3>
            <P className="text-sm text-muted-foreground">
              {data.modules.locked
                ? t("locked")
                : module
                  ? `${t("switchOffHelp")} ${moduleT("background")}`
                  : t("belongs")}
            </P>
            {!data.modules.locked && also && (
              <P className="text-sm text-muted-foreground">
                {t("switchOffAlso", { names: also })}
              </P>
            )}
            {module && !data.modules.locked && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void switchModules([module], false)}
              >
                {t("switchOff")}
              </Button>
            )}
          </Div>
        )}
      </DialogContent>
    </Dialog>
  );
}
