/**
 * Cortex Revert Widget (CLI/MCP)
 * Restored path, whether later changes were overwritten, and the diff.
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

import type { CortexRevertResponseOutput } from "../definition";
import { scopedTranslation } from "../i18n";
import { RevisionChangeLines, revisionChangeLines } from "./revision-lines.cli";

interface CliWidgetProps {
  field: { value: CortexRevertResponseOutput | null | undefined };
  fieldName: string;
}

export function CortexRevertWidget({ field }: CliWidgetProps): JSX.Element {
  const platform = useWidgetPlatform();
  const isMcp = platform === Platform.MCP;
  const locale = useWidgetLocale();

  const output = useMemo(() => {
    const v = field.value;
    if (!v) {
      return "";
    }
    const { t } = scopedTranslation.scopedT(locale);
    const status = !v.changed
      ? t("post.widget.alreadyReverted")
      : v.forced
        ? t("post.widget.revertedForced")
        : t("post.widget.reverted");
    if (isMcp) {
      return `${v.responsePath}: ${status}`;
    }
    return `${chalk.green("✓")} ${chalk.cyan(v.responsePath)} ${chalk.dim(status)}`;
  }, [field.value, isMcp, locale]);

  const changeLines = useMemo(
    () =>
      revisionChangeLines({
        diff: field.value?.diff,
        revisionId: field.value?.newRevisionId,
        color: !isMcp,
        locale,
      }),
    [field.value, isMcp, locale],
  );

  if (!output) {
    return <Box />;
  }

  return (
    <Box flexDirection="column">
      <Text wrap="truncate-end">{output}</Text>
      <RevisionChangeLines lines={changeLines} />
    </Box>
  );
}

CortexRevertWidget.cliWidget = true as const;
