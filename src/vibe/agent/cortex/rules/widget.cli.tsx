/**
 * Cortex Rules Widget (CLI/MCP)
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import type { CortexRulesResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexRulesResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexRulesWidget({ field }: CliWidgetProps): JSX.Element {
  const isMcp = useWidgetPlatform() === Platform.MCP;
  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    const lines = v.rules.map((rule) => {
      const state = `${rule.path} ${rule.chars}${rule.changed ? " [changed since]" : ""}`;
      const text = isMcp ? state : `${rule.fits ? "📌" : "✂️ "} ${state}`;
      return rule.note ? `${text}\n   ${rule.note}` : text;
    });
    return [isMcp ? v.note : chalk.dim(v.note), ...lines].join("\n");
  }, [field.value, isMcp]);

  return output ? (
    <Box flexDirection="column">
      <Text>{output}</Text>
    </Box>
  ) : (
    <Box />
  );
}

CortexRulesWidget.cliWidget = true as const;
