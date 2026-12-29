"use client";

import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

interface ReminderRow {
  id: string;
  /** The row opens this invoice. */
  invoiceId?: string;
  cells: Readonly<Record<string, ReactNode>>;
  /** What a phone shows in place of the columns. */
  title: string;
  subtitle: string;
  badge: ReactNode;
  action?: ReactNode;
}

/** A list around reminders: columns on a wide screen, cards with the same buttons on a phone. */
export function ReminderTable({
  label,
  columns,
  rows,
}: {
  label: string;
  columns: readonly { id: string; label: string; numeric?: boolean }[];
  rows: readonly ReminderRow[];
}): JSX.Element {
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const openInvoice = (invoiceId: string): void => {
    void import("../../[invoiceId]/get/definition").then((invoice) =>
      navigation.push(invoice.default.GET, { urlPathParams: { invoiceId } }),
    );
  };
  const onOpen = (row: ReminderRow): (() => void) | undefined => {
    const { invoiceId } = row;
    return interactive && invoiceId
      ? (): void => openInvoice(invoiceId)
      : undefined;
  };
  const hasActions = rows.some((row) => Boolean(row.action));
  return (
    <RecordTable
      plain
      label={label}
      columns={
        hasActions
          ? [...columns, { id: "action", label: "", numeric: true }]
          : columns
      }
      rows={rows.map((row) => ({
        id: row.id,
        cells: hasActions ? { ...row.cells, action: row.action } : row.cells,
        onOpen: onOpen(row),
      }))}
      compact={
        <Div className="flex flex-col gap-2">
          {rows.map((row) => (
            <ListItem
              key={row.id}
              title={row.title}
              subtitle={row.subtitle}
              meta={row.badge}
              actions={row.action}
              onClick={onOpen(row)}
            />
          ))}
        </Div>
      }
    />
  );
}
