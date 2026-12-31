"use client";

import { createContext, type JSX, type ReactNode, useContext } from "react";

import type {
  CustomColumn,
  CustomColumnValue,
} from "../../../core/definition/custom-columns";
import type { WidgetData } from "../../../core/utils/json";
import type { ControlPanelSelectionAction } from "../control-panel";
import type { ResourceRecord } from "./projection";
import type { ResourceRowAction } from "./row-actions";

export interface CollectionSlotsProps {
  /** A collection can name the currently selected section. */
  titleForRequest?: (request: ResourceRecord) => string | undefined;
  buttons?: ReactNode;
  /** Values the active list can carry into its existing creation form. */
  createData?: ResourceRecord;
  /** First action for an unfiltered empty collection, e.g. open a prerequisite. */
  emptyAction?: ReactNode;
  /** Above the records, below the control panel (a quick-add line). */
  header?: ReactNode;
  /** Figures about the records, above them. Silent while the list is empty. */
  summary?: ReactNode;
  /** Show matches before presets and supplementary controls during a search. */
  searchResultsFirst?: boolean;
  footer?: ReactNode;
  /** Alternate result view with the same request controls. */
  body?: JSX.Element;
  toolbarLeading?: ReactNode;
  /** Keep preset tabs in a disclosure when the default workflow needs less chrome. */
  presetDisclosureLabel?: string;
  /** Keep every preset visible when the collection is narrow. */
  wrapPresetTabs?: true;
  calendarRange?: { start: string; end: string };
  compactRowDetail?: true;
  /** Keep these facts' column labels visible when the table header is absent. */
  compactLabels?: readonly string[];
  /** Columns that say nothing in the currently selected section. */
  hiddenColumns?: (request: ResourceRecord) => readonly string[];
  scope?: readonly string[];
  /** Filters that identify the parent record on a scoped collection. */
  scopeFilters?: readonly string[];
  filterFields?: Readonly<Record<string, ReactNode>>;
  renderCell?: (
    columnId: string,
    value: WidgetData,
    row: Record<string, WidgetData>,
  ) => ReactNode;
  /** Domain-specific display labels for group tabs and headings. */
  groupLabel?: (value: WidgetData) => string | undefined;
  groupTabs?: {
    wrap?: true;
    /** Request fields to clear when choosing a different group. */
    reset?: readonly string[];
  };
  rowTitle?: (row: Record<string, WidgetData>) => string | undefined;
  rowDetail?: (row: Record<string, WidgetData>) => string | undefined;
  customEdit?: (
    row: Record<string, WidgetData>,
    column: CustomColumn,
  ) => ((value: CustomColumnValue) => Promise<string | undefined>) | undefined;
  rowActions?: (
    row: Record<string, WidgetData>,
  ) => readonly ResourceRowAction[];
  selectionActions?: (
    keys: readonly string[],
  ) => readonly ControlPanelSelectionAction[];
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
