/**
 * Video + Audio Mux CLI Widget
 * Renders the muxed MP4 file for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { VideoAudioMuxPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: VideoAudioMuxPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: VideoAudioMuxPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold("Video and audio combined")}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.videoUrl, { absolute: true }))}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s`)}`,
    `${chalk.dim("Size")}      ${String(value.width)} x ${String(value.height)}`,
    `${chalk.dim("Audio")}     ${value.mixedExistingAudio ? "mixed with original audio (AAC)" : "replaced audio (AAC)"}`,
    `${chalk.dim("Video")}     ${value.reencodedVideo ? "re-encoded (H.264)" : "stream copy"}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: VideoAudioMuxPostResponseOutput): string {
  return [
    "Video and audio combined into one MP4 (H.264 + AAC).",
    `URL: ${resolveMediaSrc(value.videoUrl, { absolute: true })}`,
    `Length: ${String(value.durationSeconds)}s`,
    `Size: ${String(value.width)} x ${String(value.height)}`,
    `Audio mode: ${value.appliedAudioMode}${value.mixedExistingAudio ? " (mixed with existing audio)" : ""}`,
    `Video re-encoded: ${value.reencodedVideo ? "yes" : "no"}`,
    "Credits used: 0",
  ].join("\n");
}

export function VideoAudioMuxWidget({ field }: CliWidgetProps): JSX.Element {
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

VideoAudioMuxWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { VideoAudioMuxWidget as VideoAudioMuxContainer };
