/**
 * Video Audio Extract CLI Widget
 * Renders the saved sound track for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { VideoAudioExtractPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: VideoAudioExtractPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function describeMode(value: VideoAudioExtractPostResponseOutput): string {
  return value.reencoded
    ? `re-encoded from ${value.sourceCodec.toUpperCase()}`
    : "exact stream copy";
}

function renderCli(value: VideoAudioExtractPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold("Sound track extracted")}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.audioUrl, { absolute: true }))}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s`)}`,
    `${chalk.dim("Codec")}     ${value.codec.toUpperCase()}`,
    `${chalk.dim("Mode")}      ${describeMode(value)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: VideoAudioExtractPostResponseOutput): string {
  return [
    "Sound track extracted into an audio file.",
    `URL: ${resolveMediaSrc(value.audioUrl, { absolute: true })}`,
    `Length: ${String(value.durationSeconds)}s`,
    `Codec: ${value.codec} (source ${value.sourceCodec})`,
    `Re-encoded: ${value.reencoded ? "yes" : "no"}`,
    "Credits used: 0",
  ].join("\n");
}

export function VideoAudioExtractWidget({
  field,
}: CliWidgetProps): JSX.Element {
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

VideoAudioExtractWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { VideoAudioExtractWidget as VideoAudioExtractContainer };
