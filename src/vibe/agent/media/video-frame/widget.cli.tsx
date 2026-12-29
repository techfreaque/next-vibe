/**
 * Video Frame CLI Widget
 * Renders the saved frame for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { VideoFramePostResponseOutput } from "./definition";
import { formatFrameTimestamp } from "./plan";

interface CliWidgetProps {
  field: {
    value: VideoFramePostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: VideoFramePostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold("Video frame saved")}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.imageUrl, { absolute: true }))}`,
    `${chalk.dim("Taken at")}  ${chalk.yellow(formatFrameTimestamp(value.timestampSeconds))} ${chalk.dim(`of ${formatFrameTimestamp(value.videoDurationSeconds)}`)}`,
    `${chalk.dim("Size")}      ${chalk.yellow(`${String(value.width)} x ${String(value.height)}`)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: VideoFramePostResponseOutput): string {
  return [
    "Video frame saved as an image.",
    `URL: ${resolveMediaSrc(value.imageUrl, { absolute: true })}`,
    `Taken at: ${String(value.timestampSeconds)}s of ${String(value.videoDurationSeconds)}s`,
    `Size: ${String(value.width)} x ${String(value.height)} px`,
    "Credits used: 0",
  ].join("\n");
}

export function VideoFrameWidget({ field }: CliWidgetProps): JSX.Element {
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

VideoFrameWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { VideoFrameWidget as VideoFrameContainer };
