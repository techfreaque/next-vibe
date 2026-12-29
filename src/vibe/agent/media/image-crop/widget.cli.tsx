/**
 * Image Crop CLI Widget
 * Renders the cropped image for CLI and MCP platforms.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import { useWidgetPlatform } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { ImageCropPostResponseOutput } from "./definition";

interface CliWidgetProps {
  field: {
    value: ImageCropPostResponseOutput | null | undefined;
  };
  fieldName: string;
}

function renderCli(value: ImageCropPostResponseOutput): string {
  return [
    `${chalk.green("✓")} ${chalk.bold(`Image cropped`)}`,
    "",
    `${chalk.dim("URL")}       ${chalk.cyan(resolveMediaSrc(value.imageUrl, { absolute: true }))}`,
    `${chalk.dim("Size")}      ${chalk.yellow(`${String(value.width)} x ${String(value.height)}`)} ${chalk.dim(`(from ${String(value.sourceWidth)} x ${String(value.sourceHeight)})`)}`,
    `${chalk.dim("Credits")}   ${chalk.green("free")}`,
  ].join("\n");
}

function renderMcp(value: ImageCropPostResponseOutput): string {
  return [
    `Image cropped into one image.`,
    `URL: ${resolveMediaSrc(value.imageUrl, { absolute: true })}`,
    `Size: ${String(value.width)} x ${String(value.height)} px (from ${String(value.sourceWidth)} x ${String(value.sourceHeight)})`,
    "Credits used: 0",
  ].join("\n");
}

export function ImageCropWidget({ field }: CliWidgetProps): JSX.Element {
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

ImageCropWidget.cliWidget = true as const;

// The definition lazy-loads "./widget" by this name; on CLI/MCP that resolves
// to this file.
export { ImageCropWidget as ImageCropContainer };
