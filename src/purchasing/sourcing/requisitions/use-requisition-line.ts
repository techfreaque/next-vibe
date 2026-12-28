"use client";

import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import requisitionDefinition from "./[requisitionId]/definition";

/** Number, title and amount of the request a form acts on. */
export function useRequisitionLine(
  requisitionId: string | undefined,
): string | undefined {
  const interactive = useWidgetIsInteractive();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const requisition = useApiQuery({
    endpoint: requisitionDefinition.GET,
    urlPathParams: { requisitionId: requisitionId ?? "" },
    options: { enabled: interactive && Boolean(requisitionId) },
    logger,
    user,
  }).data?.requisition;
  return requisition
    ? `${requisition.requisitionNumber} ${requisition.title}, ${formatMoney(requisition.estimatedTotal, requisition.currency, locale)}`
    : undefined;
}
