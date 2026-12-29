/**
 * Cortex Preview Widget (CLI/MCP)
 */

import { Box, Text } from "ink";
import { Platform } from "next-vibe/platforms/platforms";
import {
  useWidgetLocale,
  useWidgetPlatform,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import {
  RevisionChangeLines,
  revisionChangeLines,
} from "../revert/widget/revision-lines.cli";
import type { CortexPreviewResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export function CortexPreviewWidget({
  field: { value },
}: {
  field: { value: CortexPreviewResponseOutput | null | undefined };
  fieldName: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const color = useWidgetPlatform() !== Platform.MCP;
  const { t } = scopedTranslation.scopedT(locale);
  if (!value) {
    return <Box />;
  }
  return (
    <Box flexDirection="column">
      <Text>{value.responsePath}</Text>
      {value.responseInstance ? (
        <Text>
          {t("post.widget.onInstance", { instance: value.responseInstance })}
        </Text>
      ) : null}
      {value.problem ? (
        <Text>
          {t(`post.problems.${value.problem}`, {
            instance: value.responseInstance ?? "",
          })}
        </Text>
      ) : null}
      {value.deleteEligibility ? (
        <Text>{t(`post.eligibility.${value.deleteEligibility.status}`)}</Text>
      ) : null}
      {value.deleteEligibility?.protection ? (
        <Text>
          {t(`post.protection.${value.deleteEligibility.protection.mode}`, {
            path: value.deleteEligibility.protection.path,
          })}
        </Text>
      ) : null}
      {value.isNew ? <Text>{t("post.widget.newFile")}</Text> : null}
      <RevisionChangeLines
        lines={
          value.diff
            ? revisionChangeLines({
                diff: value.diff,
                revisionId: null,
                color,
                locale,
              })
            : value.files
        }
      />
    </Box>
  );
}

CortexPreviewWidget.cliWidget = true as const;
