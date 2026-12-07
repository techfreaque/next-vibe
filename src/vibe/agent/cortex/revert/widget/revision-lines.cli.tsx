/**
 * Revision lines (CLI/MCP counterpart of ./revision-changes.tsx): unified diff lines + the revert command for one
 * cortex-edit / cortex-write / cortex-revert result. Shared by the cortex
 * CLI widgets; returns plain lines so each widget composes its own output.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import {
  type CortexDiff,
  type CortexDiffRow,
  cortexDiffRows,
} from "../../_shared/content-diff";
import { scopedTranslation } from "../i18n";

/** Rows printed before the rest is summarised. */
const CLI_MAX_ROWS = 40;

function plainRow(row: CortexDiffRow): string {
  if (row.kind === "hunk") {
    return row.text;
  }
  const marker = row.kind === "add" ? "+" : row.kind === "remove" ? "-" : " ";
  return `${marker}${row.text}`;
}

function colorRow(row: CortexDiffRow): string {
  const line = plainRow(row);
  switch (row.kind) {
    case "hunk":
      return chalk.cyan(line);
    case "add":
      return chalk.green(line);
    case "remove":
      return chalk.red(line);
    default:
      return chalk.dim(line);
  }
}

export function revisionChangeLines({
  diff,
  revisionId,
  color,
  locale,
}: {
  diff: CortexDiff | null | undefined;
  revisionId: string | null | undefined;
  color: boolean;
  locale: CountryLanguage;
}): string[] {
  const { t } = scopedTranslation.scopedT(locale);
  const lines: string[] = [];
  if (diff) {
    const rows = cortexDiffRows(diff);
    const summary = `+${diff.added} -${diff.removed}`;
    lines.push(color ? chalk.bold(summary) : summary);
    for (const row of rows.slice(0, CLI_MAX_ROWS)) {
      lines.push(color ? colorRow(row) : plainRow(row));
    }
    if (rows.length > CLI_MAX_ROWS || diff.truncated) {
      const note = t("post.widget.truncated");
      lines.push(color ? chalk.dim(note) : note);
    }
  }
  if (revisionId) {
    const hint = t("post.widget.cliHint", { revisionId });
    lines.push(color ? chalk.dim(hint) : hint);
  }
  return lines;
}

export function RevisionChangeLines({
  lines,
}: {
  lines: string[];
}): JSX.Element {
  return (
    <Box flexDirection="column">
      {lines.map((line, index) => (
        <Text key={index} wrap="truncate-end">
          {line}
        </Text>
      ))}
    </Box>
  );
}
