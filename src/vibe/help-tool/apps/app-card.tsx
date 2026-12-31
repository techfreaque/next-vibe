"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { cn } from "../../unified-ui/_shared/cn";
import type { AppCard } from "./definition";
import { scopedTranslation } from "./i18n";
import { AppTile } from "./tile";

export const chosenCard =
  "border-primary bg-primary/5 ring-1 ring-inset ring-primary hover:bg-primary/5";

/** An app with what one can do with it. The whole card opens its details. */
export function AppStoreCard({
  app,
  locale,
  busy,
  canSwitchOff,
  onDetails,
  onAdd,
  onRemove,
}: {
  app: AppCard;
  locale: CountryLanguage;
  busy: boolean;
  canSwitchOff: boolean;
  onDetails: () => void;
  onAdd: () => void;
  onRemove: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const mine = app.state === "mine";
  return (
    <Div
      data-app-card={app.key}
      className="relative flex min-w-0 items-start gap-3 rounded-lg border bg-card p-3 hover:bg-accent/40"
    >
      <AppTile app={app} />
      <Div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="unset"
          title={t("more", { app: app.name })}
          onClick={onDetails}
          className="justify-start whitespace-normal text-start text-base font-medium after:absolute after:inset-0 after:rounded-lg hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {app.name}
        </Button>
        <P className="line-clamp-3 text-sm leading-snug text-muted-foreground">
          {app.line}
        </P>
        {app.state === "off" && (
          <Span className="mt-1 text-xs font-medium">{t("off")}</Span>
        )}
      </Div>
      <Div className="relative z-10 flex shrink-0 items-center gap-1">
        {!mine && (
          <Button type="button" size="sm" disabled={busy} onClick={onAdd}>
            {t("add")}
          </Button>
        )}
        {mine && app.path && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/${locale}${app.path}`}>{t("open")}</Link>
          </Button>
        )}
        {mine && (app.path || canSwitchOff) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={t("more", { app: app.name })}
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {app.path && (
                <DropdownMenuItem disabled={busy} onSelect={onRemove}>
                  {t("remove")}
                </DropdownMenuItem>
              )}
              {canSwitchOff && (
                <DropdownMenuItem onSelect={onDetails}>
                  {t("switchOff")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </Div>
    </Div>
  );
}

/** An app while a choice is being made: a click marks it or leaves it out. */
export function AppChoiceCard({
  app,
  marked,
  note,
  disabled,
  onToggle,
}: {
  app: AppCard;
  marked: boolean;
  /** Why there is nothing to choose, such as "Already added". */
  note?: string;
  disabled: boolean;
  onToggle: () => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={marked}
      disabled={disabled || note !== undefined}
      onClick={onToggle}
      className={cn(
        "h-auto min-w-0 items-start justify-start gap-3 whitespace-normal rounded-lg bg-card p-3 text-start font-normal [&_svg]:size-6",
        marked && chosenCard,
        note && "disabled:opacity-100",
      )}
    >
      <AppTile app={app} />
      <Span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Span className="text-base font-medium">{app.name}</Span>
        <Span className="line-clamp-3 text-sm leading-snug text-muted-foreground">
          {app.line}
        </Span>
        {note && <Span className="mt-1 text-xs font-medium">{note}</Span>}
      </Span>
    </Button>
  );
}
