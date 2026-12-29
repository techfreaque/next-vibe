/**
 * Cortex List Widget (CLI/MCP)
 * Directory listing with file/folder differentiation.
 * CLI: colored entries with icons, aligned sizes, type indicators
 * MCP: compact one-line-per-entry, parseable
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import {
  useWidgetLocale,
  useWidgetPlatform,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { formatBytesCli } from "../_shared/format-bytes";
import { cortexFolderName, cortexRootEmoji } from "../_shared/roots";
import type { CortexListResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexListResponseOutput | null | undefined };
  fieldName: string;
}

/** Which files are rules in every chat, and which of those are cut. */
function pinMark(entry: CortexListResponseOutput["entries"][number]): string {
  if (!entry.pinned) {
    return "";
  }
  return entry.pinFits === false ? "  [pinned, partly loaded]" : "  [pinned]";
}

export function CortexListWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const locale = useWidgetLocale();
  const isMcp = platform === Platform.MCP;

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }

    if (v.entries.length === 0) {
      return isMcp ? "Empty directory." : chalk.dim("Empty directory.");
    }

    const partial = v.complete === false ? ", older ones are not listed" : "";
    if (isMcp) {
      const lines = [`${v.responsePath} (${v.total} items${partial})`];
      for (const e of v.entries) {
        if (e.nodeType === "dir") {
          const size = e.size !== null ? ` ${e.size}B` : "";
          lines.push(`  dir  ${e.entryPath}${size}`);
        } else {
          const size = e.size !== null ? ` ${e.size}B` : "";
          lines.push(`  file ${e.entryPath}${size}${pinMark(e)}`);
        }
      }
      return lines.join("\n");
    }

    const nameOf = (
      entry: CortexListResponseOutput["entries"][number],
    ): string =>
      entry.nodeType === "dir"
        ? cortexFolderName(entry.entryPath, locale, entry.title ?? entry.name)
        : entry.name;
    const maxName = Math.max(...v.entries.map((e) => nameOf(e).length), 4);
    const lines: string[] = [
      chalk.bold(v.responsePath) + chalk.dim(` (${v.total} items${partial})`),
      "",
    ];

    for (const e of v.entries) {
      if (e.nodeType === "dir") {
        const name = chalk.bold(nameOf(e).padEnd(maxName));
        const size = chalk.dim(formatBytesCli(e.size));
        lines.push(
          `  ${cortexRootEmoji(e.entryPath)} ${name}  ${size}  ${chalk.dim(e.entryPath)}`,
        );
      } else {
        const icon = chalk.green("📄");
        const name = chalk.white(nameOf(e).padEnd(maxName));
        const size = chalk.dim(formatBytesCli(e.size));
        lines.push(`  ${icon} ${name}  ${size}${chalk.yellow(pinMark(e))}`);
      }
    }

    return lines.join("\n");
  }, [field.value, isMcp, locale]);

  if (!output) {
    return <Box />;
  }

  return (
    <Box flexDirection="column">
      <Text wrap="truncate-end">{output}</Text>
    </Box>
  );
}

CortexListWidget.cliWidget = true as const;
