/**
 * Video Concat CLI Widget
 * Renders the joined video file for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { VideoConcatPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: VideoConcatPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: VideoConcatPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold(`${String(value.clipCount)} clips joined`)}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.videoUrl, { absolute: true }))}`,
    `${chalk.dim("Length")}    ${chalk.yellow(`${String(value.durationSeconds)}s`)}`,
    `${chalk.dim("Mode")}      ${value.reencoded ? "re-encoded (H.264 + AAC)" : "stream copy"}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: VideoConcatPostResponseOutput): string {
  return [
    `${String(value.clipCount)} clips joined into one MP4.`,
    `URL: ${resolveMediaSrc(value.videoUrl, { absolute: true })}`,
    `Length: ${String(value.durationSeconds)}s`,
    `Re-encoded: ${value.reencoded ? "yes" : "no"}`,
    "Credits used: 0",
  ].join("\n");
}

export function VideoConcatWidget({ field }: CliWidgetProps): JSX.Element {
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

VideoConcatWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { VideoConcatWidget as VideoConcatContainer };
