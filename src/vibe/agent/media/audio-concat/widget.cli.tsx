/**
 * Audio Concat CLI Widget
 * Renders the joined audio file for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { AudioConcatPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: AudioConcatPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: AudioConcatPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold(`${String(value.clipCount)} clips joined`)}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.audioUrl, { absolute: true }))}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s`)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: AudioConcatPostResponseOutput): string {
  return [
    `${String(value.clipCount)} clips joined into one MP3.`,
    `URL: ${resolveMediaSrc(value.audioUrl, { absolute: true })}`,
    `Length: ${String(value.durationSeconds)}s`,
    "Credits used: 0",
  ].join("\n");
}

export function AudioConcatWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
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

AudioConcatWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { AudioConcatWidget as AudioConcatContainer };
