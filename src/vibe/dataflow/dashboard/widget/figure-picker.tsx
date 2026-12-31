"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { scopedTranslation } from "../i18n";
import { displaysFor, type SenseFigure } from "../schema";

/** Every figure the viewer may add, by the app it comes from. */
export function FigurePicker({
  figures,
  locale,
  onPick,
  onClose,
}: {
  figures: readonly SenseFigure[] | undefined;
  locale: CountryLanguage;
  onPick: (figure: SenseFigure) => void;
  onClose: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [search, setSearch] = useState("");
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set());
  const term = search.trim().toLocaleLowerCase();
  const found = figures?.filter(({ label, group, app }) =>
    `${label} ${group} ${app}`.toLocaleLowerCase().includes(term),
  );
  const apps = [...new Set(found?.map(({ app }) => app))].map((app) => {
    const items = found?.filter((figure) => figure.app === app) ?? [];
    // Its own app stands open, a search opens whatever it found.
    const open =
      term !== "" || items.some(({ foreign }) => !foreign) !== toggled.has(app);
    return { app, items, open };
  });
  return (
    <SectionGroup
      title={t("edit.addTitle")}
      subtitle={
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7"
          aria-label={t("edit.done")}
          onClick={onClose}
        >
          <X className="size-4" />
        </Button>
      }
    >
      <Div className="p-3">
        <Input
          aria-label={t("edit.search")}
          placeholder={t("edit.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Div>
      {!found ? (
        <LoadingBlock />
      ) : found.length === 0 ? (
        <P className="px-4 pb-4 text-sm text-muted-foreground">
          {t("edit.noFigures")}
        </P>
      ) : (
        <Div className="max-h-96 min-w-0 overflow-y-auto border-t">
          {apps.map(({ app, items, open }) => (
            <Div key={app} className="min-w-0 border-b p-2 last:border-b-0">
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-between gap-2 px-2"
                aria-expanded={open}
                disabled={term !== ""}
                onClick={() => {
                  const next = new Set(toggled);
                  if (!next.delete(app)) {
                    next.add(app);
                  }
                  setToggled(next);
                }}
              >
                <Span className="min-w-0 truncate font-medium">{app}</Span>
                <Span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  {items.length}
                  <ChevronDown
                    className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </Span>
              </Button>
              {open && (
                <Figures items={items} locale={locale} onPick={onPick} />
              )}
            </Div>
          ))}
        </Div>
      )}
    </SectionGroup>
  );
}

/** The figures of one app, by the page they come from. */
function Figures({
  items,
  locale,
  onPick,
}: {
  items: readonly SenseFigure[];
  locale: CountryLanguage;
  onPick: (figure: SenseFigure) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const groups = [...new Set(items.map(({ group }) => group))];
  return (
    <>
      {groups.map((group) => (
        <Div key={group} className="min-w-0">
          <P className="px-2 py-1 text-xs text-muted-foreground">{group}</P>
          <Div className="grid grid-cols-1 gap-1 @3xl:grid-cols-2">
            {items
              .filter((figure) => figure.group === group)
              .map((figure) => {
                const [display] = displaysFor(figure.shape);
                return (
                  <ListItem
                    key={`${figure.tool}:${figure.figure}`}
                    title={figure.label}
                    wrapTitle
                    subtitle={figure.description}
                    trailing={
                      display && (
                        <Span className="text-xs text-muted-foreground">
                          {t(`edit.displays.${display}`)}
                        </Span>
                      )
                    }
                    onClick={() => onPick(figure)}
                  />
                );
              })}
          </Div>
        </Div>
      ))}
    </>
  );
}
