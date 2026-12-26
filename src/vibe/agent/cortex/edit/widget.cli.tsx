/**
 * Cortex Edit Widget (CLI/MCP)
 * Confirmation display for file edit operations.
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

import {
  RevisionChangeLines,
  revisionChangeLines,
} from "../revert/widget/revision-lines.cli";
import type { CortexEditResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexEditResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexEditWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;
  const locale = useWidgetLocale();

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }

    if (isMcp) {
      return `Edited: ${v.responsePath} (${v.replacements} replacements, ${v.size}B)`;
    }

    return `${chalk.green("✓")} ${chalk.bold("Edited")} ${chalk.cyan(v.responsePath)} ${chalk.dim(`${v.replacements} replacements, ${v.size}B`)}`;
  }, [field.value, isMcp]);

  const changeLines = useMemo(
    () =>
      revisionChangeLines({
        diff: field.value?.diff,
        revisionId: field.value?.revisionId,
        color: !isMcp,
        locale,
      }),
    [field.value, isMcp, locale],
  );

  if (!output) {
    return <Box />;
  }

  return (
    <Box flexDirection="column">
      <Text wrap="truncate-end">{output}</Text>
      {field.value?.note ? <Text>{field.value.note}</Text> : null}
      <RevisionChangeLines lines={changeLines} />
    </Box>
  );
}

CortexEditWidget.cliWidget = true as const;
