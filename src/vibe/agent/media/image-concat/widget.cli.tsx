/**
 * Image Concat CLI Widget
 * Renders the combined image for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { ImageConcatPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: ImageConcatPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: ImageConcatPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold(`${String(value.imageCount)} images combined`)}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.imageUrl, { absolute: true }))}`,
    `${chalk.dim("Size")}      ${chalk.yellow(`${String(value.width)} x ${String(value.height)}`)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: ImageConcatPostResponseOutput): string {
  return [
    `${String(value.imageCount)} images combined into one image.`,
    `URL: ${resolveMediaSrc(value.imageUrl, { absolute: true })}`,
    `Size: ${String(value.width)} x ${String(value.height)} px`,
    "Credits used: 0",
  ].join("\n");
}

export function ImageConcatWidget({ field }: CliWidgetProps): JSX.Element {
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

ImageConcatWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { ImageConcatWidget as ImageConcatContainer };
