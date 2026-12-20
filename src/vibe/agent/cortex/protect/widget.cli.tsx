/**
 * Cortex Protect Widget (CLI/MCP)
 * Confirmation display for updating Cortex AI write protection.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import type { CortexProtectResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexProtectResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexProtectWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    if (isMcp) {
      return `Protection for ${v.responsePath}: ${v.responseProtectionMode}`;
    }
    return `${chalk.green("✓")} ${chalk.bold("Protection")} ${chalk.cyan(v.responsePath)} -> ${chalk.yellow(v.responseProtectionMode)}`;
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

CortexProtectWidget.cliWidget = true as const;
