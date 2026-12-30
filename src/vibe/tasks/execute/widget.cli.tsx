/**
 * Task Execute CLI Widget
 * Renders task execution result for CLI and MCP platforms.
 * CLI: colored output with status icon, duration, timestamps
 * MCP: compact plain text
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { formatElapsedDuration } from "next-vibe/core/utils/format-elapsed-duration";
import type { JSX } from "react";
import { useMemo } from "react";

import { Platform } from "../../platforms/platforms";
import {
  useWidgetLocale,
  useWidgetPlatform,
} from "../../unified-ui/_shared/use-widget-context";
import { CronTaskStatus } from "../enum";
import type { TaskExecuteResponseOutput } from "./definition";
import { formatExecutionDate } from "./format-execution-date";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CliWidgetProps {
  field: {
    value: TaskExecuteResponseOutput | null | undefined;
  };
  fieldName: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function statusIcon(status: string | null | undefined): string {
  if (status === CronTaskStatus.COMPLETED) {
    return "✓";
  }
  if (
    status === CronTaskStatus.FAILED ||
    status === CronTaskStatus.ERROR ||
    status === CronTaskStatus.TIMEOUT
  ) {
    return "✗";
  }
  return "~";
}

// ---------------------------------------------------------------------------
// Render functions
// ---------------------------------------------------------------------------

function renderCli(value: TaskExecuteResponseOutput): string {
  const lines: string[] = [];
  const isSuccess = value.success;
  const status = value.status;
  const icon = statusIcon(status);

  const iconColored = isSuccess ? chalk.green(icon) : chalk.red(icon);

  const header = `${iconColored} ${isSuccess ? chalk.bold.green("Task Executed Successfully") : chalk.bold.red("Task Execution Failed")}`;
  lines.push(header);
  lines.push("");

  if (value.taskName) {
    lines.push(`${chalk.dim("Task")}      ${chalk.bold(value.taskName)}`);
  }
  if (value.taskId) {
    lines.push(`${chalk.dim("ID")}        ${chalk.cyan(value.taskId)}`);
  }
  if (status) {
    const statusColored = isSuccess ? chalk.green(status) : chalk.red(status);
    lines.push(`${chalk.dim("Status")}    ${statusColored}`);
  }
  if (value.duration !== undefined && value.duration !== null) {
    lines.push(
      `${chalk.dim("Duration")}  ${chalk.yellow(formatElapsedDuration(value.duration))}`,
    );
  }
  if (value.executedAt) {
    lines.push(
      `${chalk.dim("Executed")}  ${formatExecutionDate(value.executedAt)}`,
    );
  }
  if (value.message) {
    lines.push("");
    lines.push(chalk.dim(value.message));
  }

  return lines.join("\n");
}

function renderMcp(value: TaskExecuteResponseOutput): string {
  const lines: string[] = [];
  const isSuccess = value.success;
  const status = value.status;

  lines.push(
    isSuccess ? "Task executed successfully." : "Task execution failed.",
  );

  if (value.taskName) {
    lines.push(`Task: ${value.taskName}`);
  }
  if (value.taskId) {
    lines.push(`ID: ${value.taskId}`);
  }
  if (status) {
    lines.push(`Status: ${status}`);
  }
  if (value.duration !== undefined && value.duration !== null) {
    lines.push(`Duration: ${formatElapsedDuration(value.duration)}`);
  }
  if (value.executedAt) {
    lines.push(`Executed: ${formatExecutionDate(value.executedAt)}`);
  }
  if (value.message) {
    lines.push(`Message: ${value.message}`);
  }

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Main widget
// ---------------------------------------------------------------------------

export function TaskExecuteContainer({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const locale = useWidgetLocale();
  const isMcp = platform === Platform.MCP;

  const output = useMemo(() => {
    const value = field.value;
    if (!value) {
      return "";
    }
    return isMcp ? renderMcp(value) : renderCli(value);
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

TaskExecuteContainer.cliWidget = true as const;
