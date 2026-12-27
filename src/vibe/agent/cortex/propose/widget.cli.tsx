/**
 * Cortex Propose Widget (CLI/MCP)
 */

import { Box, Text } from "ink";
import type { JSX } from "react";

import type { CortexProposeResponseOutput } from "./definition";

interface CliWidgetProps {
  field: { value: CortexProposeResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexProposeWidget({
  field: { value },
}: CliWidgetProps): JSX.Element {
  return value ? (
    <Box flexDirection="column">
      <Text>
        {[
          value.note,
          ...value.approved.map(({ path, action }) => `${action}: ${path}`),
        ].join("\n")}
      </Text>
    </Box>
  ) : (
    <Box />
  );
}
CortexProposeWidget.cliWidget = true as const;
