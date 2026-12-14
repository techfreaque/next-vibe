/**
 * run_code Widget (CLI/MCP)
 * Python error, output, saved files with download links, notes.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import type { RunCodeResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: RunCodeResponseOutput | null | undefined };
  fieldName: string;
}

export function RunCodeWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    const lines: string[] = [];
    if (isMcp) {
      if (v.error) {
        lines.push(`Python error:\n${v.error}`);
      }
      if (v.stdout) {
        lines.push(`stdout:\n${v.stdout}`);
      }
      if (v.stderr) {
        lines.push(`stderr:\n${v.stderr}`);
      }
      for (const file of v.outputFiles) {
        lines.push(
          `Saved ${file.path} (${file.mimeType}, ${String(file.size)} bytes): ${file.downloadUrl}`,
        );
      }
      lines.push(...v.notes);
      lines.push(`CPU ${String(v.cpuSeconds)} s, ${String(v.wallMs)} ms`);
      return lines.join("\n");
    }
    if (v.error) {
      lines.push(chalk.red(v.error));
    }
    if (v.stdout) {
      lines.push(v.stdout);
    }
    if (v.stderr) {
      lines.push(chalk.yellow(v.stderr));
    }
    for (const file of v.outputFiles) {
      lines.push(
        `${chalk.green("✓")} ${chalk.cyan(file.path)} ${chalk.dim(`${String(file.size)} bytes`)}\n  ${chalk.dim(file.downloadUrl)}`,
      );
    }
    for (const note of v.notes) {
      lines.push(chalk.dim(note));
    }
    lines.push(
      chalk.dim(`CPU ${String(v.cpuSeconds)} s, ${String(v.wallMs)} ms`),
    );
    return lines.join("\n");
  }, [field.value, isMcp]);

  if (!output) {
    return <Box />;
  }

  return (
    <Box flexDirection="column">
      <Text>{output}</Text>
    </Box>
  );
}

RunCodeWidget.cliWidget = true as const;
