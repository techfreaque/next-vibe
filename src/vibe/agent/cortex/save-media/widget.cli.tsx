/**
 * Cortex Save Media Widget (CLI/MCP)
 * Confirmation for a file kept in Cortex.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { CortexSaveMediaResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexSaveMediaResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexSaveMediaWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    const url = resolveMediaSrc(v.mediaUrl, { absolute: true });
    if (isMcp) {
      return [
        `Saved to Cortex: ${v.responsePath}`,
        `Link for a note: ${v.link ?? v.responsePath}`,
        `Kept file (${v.mimeType}, ${String(v.size)} bytes): ${url}`,
        "The copy stays when the original chat is deleted.",
      ].join("\n");
    }
    return [
      `${chalk.green("✓")} ${chalk.bold("Saved to Cortex")} ${chalk.cyan(v.responsePath)}`,
      `${chalk.dim("File")}   ${chalk.cyan(url)}`,
      `${chalk.dim("Type")}   ${v.mimeType} ${chalk.dim(`${String(v.size)} bytes`)}`,
    ].join("\n");
  }, [field.value, isMcp]);

  if (!output) {
    return <Box />;
  }

  return (
    <Box flexDirection="column">
      <Text wrap="truncate-end">{output}</Text>
    </Box>
  );
}

CortexSaveMediaWidget.cliWidget = true as const;
