"use client";

import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX, ReactNode } from "react";

/** A list as a result in a chat or in a picker; the app shows the shared list. */
export function CollectionResult({
  title,
  description,
  empty,
  emptyHint,
  actions,
  toolbar,
  rows,
}: {
  title: string;
  description: string;
  empty: string;
  emptyHint: string;
  actions?: ReactNode;
  toolbar?: ReactNode;
  rows: readonly {
    id: string;
    title: string;
    /** Facts of the second line; empty ones are left out. */
    facts: readonly (string | null | undefined)[];
    meta?: string;
    badges?: ReactNode;
    onClick?: () => void;
  }[];
}): JSX.Element {
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={description}
        actions={actions}
      />
      {toolbar}
      {rows.length === 0 ? (
        <EmptyBlock title={empty} message={emptyHint} />
      ) : (
        <Div className="flex flex-col gap-2">
          {rows.map(({ id, facts, ...row }) => (
            <ListItem
              key={id}
              {...row}
              subtitle={facts.filter(Boolean).join(" · ")}
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}
