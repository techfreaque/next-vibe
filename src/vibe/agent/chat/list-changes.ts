"use client";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { toast } from "next-vibe/ui/hooks/use-toast";

/** One cached sidebar list: how to change its rows and how to load it again. */
export interface RowList<Row extends { id: string }> {
  update: (change: (rows: Row[]) => Row[]) => void;
  refetch: () => Promise<void>;
}

/** A change shown at once, which can be taken back when it was not saved. */
export interface ListChange {
  apply: () => void;
  undo: () => void;
  refetch: () => Promise<void>;
}

export function changeRow<Row extends { id: string }>(
  list: RowList<Row>,
  id: string,
  updates: Partial<Row>,
): ListChange {
  let before: Row | undefined;
  return {
    apply: () =>
      list.update((rows) => {
        before = rows.find((row) => row.id === id);
        return rows.map((row) =>
          row.id === id ? { ...row, ...updates } : row,
        );
      }),
    undo: () => {
      const shown = before;
      if (shown) {
        list.update((rows) => rows.map((row) => (row.id === id ? shown : row)));
      }
    },
    refetch: list.refetch,
  };
}

export function addRow<Row extends { id: string }>(
  list: RowList<Row>,
  added: Row,
): ListChange {
  return {
    apply: () =>
      list.update((rows) => [
        added,
        ...rows.filter((row) => row.id !== added.id),
      ]),
    undo: () =>
      list.update((rows) => rows.filter((row) => row.id !== added.id)),
    refetch: list.refetch,
  };
}

/** `pick` names the ids to take out, given the rows the list holds. */
export function removeRows<Row extends { id: string }>(
  list: RowList<Row>,
  pick: (rows: Row[]) => ReadonlySet<string>,
): ListChange {
  let removed: { row: Row; index: number }[] = [];
  return {
    apply: () =>
      list.update((rows) => {
        const ids = pick(rows);
        removed = rows.flatMap((row, index) =>
          ids.has(row.id) ? [{ row, index }] : [],
        );
        return rows.filter((row) => !ids.has(row.id));
      }),
    undo: () =>
      list.update((rows) => {
        const restored = [...rows];
        for (const { row, index } of removed) {
          if (!restored.some((shown) => shown.id === row.id)) {
            restored.splice(index, 0, row);
          }
        }
        return restored;
      }),
    refetch: list.refetch,
  };
}

/**
 * Shows the changes at once and saves them. When the save fails, the lists go
 * back to what they showed, the person is told why, and the lists load again:
 * a lost answer does not say whether the server saved. `isDone` names a failure
 * that leaves nothing to take back (deleting what is already gone).
 */
export async function saveListChanges(
  changes: ListChange[],
  save: () => Promise<{ success: true } | ErrorResponseType>,
  isDone: (error: ErrorResponseType) => boolean = () => false,
): Promise<void> {
  for (const change of changes) {
    change.apply();
  }
  let answered = false;
  let keep = false;
  try {
    const result = await save();
    answered = true;
    if (result.success) {
      return;
    }
    keep = isDone(result);
    if (!keep) {
      toast({ description: result.message, variant: "destructive" });
    }
  } finally {
    // Also when the code for the save could not be loaded and `save` rejected
    if (!answered) {
      undoAll(changes);
    }
  }
  if (!keep) {
    undoAll(changes);
  }
  await Promise.all(changes.map((change) => change.refetch()));
}

function undoAll(changes: ListChange[]): void {
  for (const change of changes.toReversed()) {
    change.undo();
  }
}
