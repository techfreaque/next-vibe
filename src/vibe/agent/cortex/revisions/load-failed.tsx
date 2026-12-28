"use client";

import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import {
  useWidgetLocale,
  useWidgetLogger,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import type { JSX } from "react";

import type changesDefinitions from "./changes/definition";
import { scopedTranslation } from "./i18n";
import type trashDefinitions from "./trash/definition";

/** The changes or the trash did not come: what that means, and once more. */
export function LoadFailed({
  endpoint,
  name,
}: {
  endpoint: typeof changesDefinitions.GET | typeof trashDefinitions.GET;
  /** What did not come, as its page is called. */
  name: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  return (
    <EmptyBlock
      title={t("widget.failedTitle", { name })}
      message={t("widget.failedText")}
      action={{
        label: t("widget.retry"),
        onClick: () => void apiClient.refetchEndpointVariants(endpoint, logger),
      }}
    />
  );
}
