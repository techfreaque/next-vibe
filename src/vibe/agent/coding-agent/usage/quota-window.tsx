import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type { QuotaWindow } from "../../ai-stream/providers/native-agent/quota/schema";
import type { CodingAgentT } from "../i18n";

/** One quota window as a bar. Only the weekly window has a target. */
export function QuotaWindowBar({
  title,
  quota,
  t,
}: {
  title: string;
  quota: QuotaWindow;
  t: CodingAgentT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const used = Math.round(quota.usedPercent);
  const reset = quota.resetsAt
    ? formatTimestamp(quota.resetsAt, locale)
    : t("codingAgent.usage.unavailable");
  return (
    <ProgressBlock
      label={
        quota.targetPercent === null
          ? t("codingAgent.usage.windowSummaryNoTarget", { title, used, reset })
          : t("codingAgent.usage.windowSummary", {
              title,
              used,
              target: `${Math.round(quota.targetPercent)}%`,
              reset,
            })
      }
      value={quota.usedPercent}
      showPercentage={false}
    />
  );
}
