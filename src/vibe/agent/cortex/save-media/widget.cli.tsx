/**
 * Cortex Save Media Widget (CLI/MCP)
 * Confirmation for a file kept in Cortex.
 */

import chalk from "chalk";
import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import {
  useWidgetLocale,
  useWidgetPlatform,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { useMemo } from "react";

import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { CortexSaveMediaResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

interface CliWidgetProps {
  field: { value: CortexSaveMediaResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexSaveMediaWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;
  const { t } = scopedTranslation.scopedT(useWidgetLocale());

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    const url = resolveMediaSrc(v.mediaUrl, { absolute: true });
    if (isMcp) {
      return [
        `${t("post.response.path.content")}: ${v.responsePath}`,
        `Link for a note: ${v.link ?? v.responsePath}`,
        `${t("post.response.mediaUrl.content")} (${v.mimeType}, ${String(v.size)} bytes): ${url}`,
        t("post.widget.keptHint"),
        t("post.widget.deleteHint"),
      ].join("\n");
    }
    return [
      `${chalk.green("✓")} ${chalk.bold(t("post.response.path.content"))} ${chalk.cyan(v.responsePath)}`,
      `${chalk.dim(t("post.response.mediaUrl.content"))}   ${chalk.cyan(url)}`,
      `${chalk.dim("Type")}   ${v.mimeType} ${chalk.dim(`${String(v.size)} bytes`)}`,
      t("post.widget.deleteHint"),
    ].join("\n");
  }, [field.value, isMcp, t]);

  if (!output) {
    return <Box />;
  }

  return (
    <Box flexDirection="column">
      <Text wrap="truncate-end">{output}</Text>
    </Box>
  );
}

CortexSaveMediaWidget.cliWidget = true as const;
