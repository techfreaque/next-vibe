"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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
  const term = search.trim().toLocaleLowerCase();
  const found = figures?.filter(({ label, group }) =>
    `${label} ${group}`.toLocaleLowerCase().includes(term),
  );
  const groups = [...new Set(found?.map(({ group }) => group))];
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
          {groups.map((group) => (
            <Div key={group} className="min-w-0 p-2">
              <P className="px-2 py-1 text-xs font-medium text-muted-foreground">
                {group}
              </P>
              <Div className="grid gap-1 @3xl:grid-cols-2">
                {found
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
        </Div>
      )}
    </SectionGroup>
  );
}
