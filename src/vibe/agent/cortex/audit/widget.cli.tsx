/**
 * Cortex Audit Widget (CLI/MCP)
 */

import { Box, Text } from "ink";
import type { JSX } from "react";

import type { CortexAuditResponseOutput } from "./definition";

interface CliWidgetProps<T> {
  field: { value: T | null | undefined };
  fieldName: string;
}

/** The text of the files is part of it: over MCP this is all the model gets. */
export function CortexAuditWidget({
  field: { value },
}: CliWidgetProps<CortexAuditResponseOutput>): JSX.Element {
  return value ? (
    <Box flexDirection="column">
      <Text>
        {[
          value.note,
          value.next,
          ...value.toCheck.map(({ path, page, totalLines, content }) =>
            content === undefined
              ? path
              : `--- ${path} (${page?.firstLine ?? 1}-${page?.lastLine ?? totalLines ?? 1}/${totalLines ?? 1}) ---\n${content}`,
          ),
          ...value.rejected.map(({ path, reason }) => `${path}: ${reason}`),
          ...value.allFindings.map(
            ({ path, finding }) => `${path}: ${finding}`,
          ),
        ].join("\n")}
      </Text>
    </Box>
  ) : (
    <Box />
  );
}
CortexAuditWidget.cliWidget = true as const;
