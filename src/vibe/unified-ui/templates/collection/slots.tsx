"use client";

import { createContext, type JSX, type ReactNode, useContext } from "react";

import type { WidgetData } from "../../../core/utils/json";

export interface CollectionSlotsProps {
  buttons?: ReactNode;
  /** First action for an unfiltered empty collection, e.g. open a prerequisite. */
  emptyAction?: ReactNode;
  /** Above the records, below the control panel (a quick-add line). */
  header?: ReactNode;
  footer?: ReactNode;
  toolbarLeading?: ReactNode;
  scope?: readonly string[];
  filterFields?: Readonly<Record<string, ReactNode>>;
  renderCell?: (
    columnId: string,
    value: WidgetData,
    row: Record<string, WidgetData>,
  ) => ReactNode;
  /** Domain-specific display labels for group tabs and headings. */
  groupLabel?: (value: WidgetData) => string | undefined;
  rowTitle?: (row: Record<string, WidgetData>) => string | undefined;
  rowDetail?: (row: Record<string, WidgetData>) => string | undefined;
  rowActions?: (row: Record<string, WidgetData>) => ReactNode;
}

const CollectionSlotsContext = createContext<CollectionSlotsProps>({});

export function CollectionSlots({
  children,
  ...slots
}: CollectionSlotsProps & {
  children: ReactNode;
}): JSX.Element {
  return (
    <CollectionSlotsContext.Provider value={slots}>
      {children}
    </CollectionSlotsContext.Provider>
  );
}

export function useCollectionSlots(): CollectionSlotsProps {
  return useContext(CollectionSlotsContext);
}
