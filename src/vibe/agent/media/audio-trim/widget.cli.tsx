/**
 * Audio Trim CLI Widget
 * Renders the trimmed audio file for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import { formatTrimMs } from "../video-trim/plan";
import type { AudioTrimPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: AudioTrimPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function describeMode(value: AudioTrimPostResponseOutput): string {
  return value.reencoded
    ? `sample-accurate re-encode (${value.codec.toUpperCase()})`
    : `stream copy (${value.codec.toUpperCase()}), cut to the nearest audio frame`;
}

function renderCli(value: AudioTrimPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold("Audio trimmed")}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.audioUrl, { absolute: true }))}`,
    `${chalk.dim("Range")}     ${chalk.yellow(`${formatTrimMs(value.trimmedStartMs)} - ${formatTrimMs(value.trimmedEndMs)}`)}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s (${String(value.durationMs)}ms)`)}`,
    `${chalk.dim("Mode")}      ${describeMode(value)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: AudioTrimPostResponseOutput): string {
  return [
    "Audio trimmed.",
    `URL: ${resolveMediaSrc(value.audioUrl, { absolute: true })}`,
    `Range: ${String(value.trimmedStartMs)}ms - ${String(value.trimmedEndMs)}ms`,
    `Length: ${String(value.durationSeconds)}s (${String(value.durationMs)}ms)`,
    `Codec: ${value.codec}`,
    `Re-encoded: ${value.reencoded ? "yes" : "no"}`,
    "Credits used: 0",
  ].join("\n");
}

export function AudioTrimWidget({ field }: CliWidgetProps): JSX.Element {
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

AudioTrimWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { AudioTrimWidget as AudioTrimContainer };
