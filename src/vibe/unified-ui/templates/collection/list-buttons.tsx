"use client";

import { Button } from "next-vibe/ui/components/button";
import type { JSX, ReactNode } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { ControlPanelActionsMenu } from "../control-panel";
import { CollectionSlots, type CollectionSlotsProps } from "./slots";

interface ListButton {
  label: string;
  onClick: () => void;
  /** Readers get this one too, such as a report. */
  everybody?: true;
}

/** The buttons of a list, only for people who may use them. */
export function CollectionButtons({
  allowed,
  main,
  more = [],
  menuLocale,
  toolbarLeading,
  children,
  ...slots
}: Omit<CollectionSlotsProps, "buttons" | "emptyAction"> & {
  allowed: boolean | undefined;
  main?: ListButton;
  more?: readonly ListButton[];
  menuLocale?: CountryLanguage;
  children: ReactNode;
}): JSX.Element {
  const mainButton =
    allowed && main ? (
      <Button type="button" size="sm" onClick={main.onClick}>
        {main.label}
      </Button>
    ) : null;
  const others = more.filter(({ everybody }) => allowed || everybody);
  const menu = menuLocale && (
    <ControlPanelActionsMenu
      locale={menuLocale}
      actions={others.map(({ label, onClick }) => ({
        id: label,
        label,
        run: onClick,
      }))}
    />
  );
  const buttons = (
    <>
      {mainButton}
      {!menuLocale &&
        others.map(({ label, onClick }) => (
          <Button
            key={label}
            type="button"
            size="sm"
            variant="outline"
            onClick={onClick}
          >
            {label}
          </Button>
        ))}
    </>
  );
  return (
    <CollectionSlots
      {...slots}
      buttons={buttons}
      toolbarLeading={
        menu && toolbarLeading ? (
          <>
            {toolbarLeading}
            {menu}
          </>
        ) : (
          menu || toolbarLeading
        )
      }
      emptyAction={
        mainButton || (!menuLocale && others.length > 0) ? buttons : null
      }
    >
      {children}
    </CollectionSlots>
  );
}
