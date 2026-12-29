"use client";

import { Button } from "next-vibe/ui/components/button";
import type { JSX, ReactNode } from "react";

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
  children,
  ...slots
}: Omit<CollectionSlotsProps, "buttons" | "emptyAction"> & {
  allowed: boolean | undefined;
  main: ListButton;
  more?: readonly ListButton[];
  children: ReactNode;
}): JSX.Element {
  const mainButton = allowed ? (
    <Button type="button" size="sm" onClick={main.onClick}>
      {main.label}
    </Button>
  ) : null;
  const others = more.filter(({ everybody }) => allowed || everybody);
  const buttons = (
    <>
      {mainButton}
      {others.map(({ label, onClick }) => (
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
      emptyAction={mainButton || others.length > 0 ? buttons : null}
    >
      {children}
    </CollectionSlots>
  );
}
