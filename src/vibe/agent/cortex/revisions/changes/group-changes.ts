import type { CortexChangesResponseOutput } from "./definition";

type Change = CortexChangesResponseOutput["changes"][number];

/** Puts edits together that touch the same single file, by the same hand, in a row. */
export function groupChanges(
  changes: readonly Change[],
): [Change, ...Change[]][] {
  const groups: [Change, ...Change[]][] = [];
  for (const change of changes) {
    const group = groups.at(-1);
    if (group && belongs(group[0], change)) {
      group.push(change);
    } else {
      groups.push([change]);
    }
  }
  return groups;
}

function belongs(newer: Change, older: Change): boolean {
  return (
    newer.fileCount === 1 &&
    older.fileCount === 1 &&
    newer.files[0]?.path === older.files[0]?.path &&
    newer.source === older.source &&
    newer.chatTitle === older.chatTitle &&
    newer.taskName === older.taskName
  );
}
