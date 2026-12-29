/**
 * Image + Audio to Video CLI Widget
 * Renders the muxed video file for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { ImageAudioVideoPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: ImageAudioVideoPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: ImageAudioVideoPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold("Video made from image + audio")}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.videoUrl, { absolute: true }))}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s`)}`,
    `${chalk.dim("Size")}      ${String(value.width)} x ${String(value.height)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: ImageAudioVideoPostResponseOutput): string {
  return [
    "Image and audio combined into one MP4 (H.264 + AAC).",
    `URL: ${resolveMediaSrc(value.videoUrl, { absolute: true })}`,
    `Length: ${String(value.durationSeconds)}s`,
    `Size: ${String(value.width)} x ${String(value.height)}`,
    "Credits used: 0",
  ].join("\n");
}

export function ImageAudioVideoWidget({ field }: CliWidgetProps): JSX.Element {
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

ImageAudioVideoWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { ImageAudioVideoWidget as ImageAudioVideoContainer };
