/**
 * Video Trim CLI Widget
 * Renders the trimmed video file for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { VideoTrimPostResponseOutput } from "./definition";
import { formatTrimMs } from "./plan";

interface CliWidgetProps {
  field: {
    value: VideoTrimPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: VideoTrimPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold("Video trimmed")}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.videoUrl, { absolute: true }))}`,
    `${chalk.dim("Range")}     ${chalk.yellow(`${formatTrimMs(value.trimmedStartMs)} - ${formatTrimMs(value.trimmedEndMs)}`)}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s (${String(value.durationMs)}ms)`)}`,
    `${chalk.dim("Size")}      ${String(value.width)} x ${String(value.height)}`,
    `${chalk.dim("Mode")}      ${value.reencoded ? "frame-accurate re-encode (H.264 + AAC)" : "exact stream copy"}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: VideoTrimPostResponseOutput): string {
  return [
    "Video trimmed into an MP4.",
    `URL: ${resolveMediaSrc(value.videoUrl, { absolute: true })}`,
    `Range: ${String(value.trimmedStartMs)}ms - ${String(value.trimmedEndMs)}ms`,
    `Length: ${String(value.durationSeconds)}s (${String(value.durationMs)}ms)`,
    `Size: ${String(value.width)} x ${String(value.height)}`,
    `Re-encoded: ${value.reencoded ? "yes" : "no"}`,
    "Credits used: 0",
  ].join("\n");
}

export function VideoTrimWidget({ field }: CliWidgetProps): JSX.Element {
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

VideoTrimWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { VideoTrimWidget as VideoTrimContainer };
