/**
 * Cortex Pin Widget (CLI/MCP)
 * Says whether the file is a rule in every chat now, and what does not fit.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import type { CortexPinResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexPinResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexPinWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    const state = v.note ? `\n${v.note}` : "";
    if (isMcp) {
      return `${v.responsePath}: ${v.responsePinned ? "pinned" : "not pinned"}${state}`;
    }
    return `${v.responsePinned ? "📌" : "📄"} ${chalk.cyan(v.responsePath)}${state}`;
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

CortexPinWidget.cliWidget = true as const;
