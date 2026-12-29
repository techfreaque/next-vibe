"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import type { JSX } from "react";

import { scopedTranslation } from "../../document-delivery/i18n";
import delivery from "../[invoiceId]/deliver/definition";

export function InvoiceMailGap({
  invoiceId,
  retryId,
}: {
  invoiceId: string;
  retryId: string | null;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const mutation = useApiMutation(delivery.POST, logger, user);

  async function retry(id: string): Promise<void> {
    await mutation.mutateAsync({
      urlPathParams: { invoiceId },
      requestData: { retryMailId: id, isResend: true },
    });
    const [detail, list] = await Promise.all([
      import("../[invoiceId]/get/definition"),
      import("../list/definition"),
    ]);
    await Promise.all([
      apiClient.refetchEndpoint(detail.default.GET, logger, {
        urlPathParams: { invoiceId },
      }),
      apiClient.refetchEndpointVariants(list.default.GET, logger),
    ]);
  }

  return (
    <Div className="flex flex-wrap items-center gap-2">
      <StatusPill status={t("deliver.notSent")} variant="warning" />
      {retryId && interactive && !responseOnly && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={mutation.isPending}
          onClick={(event) => {
            event.stopPropagation();
            void retry(retryId);
          }}
        >
          {t("deliver.retryAction")}
        </Button>
      )}
      {!retryId && (
        <Span className="text-sm text-muted-foreground">
          {t("deliver.checkOriginal")}
        </Span>
      )}
      {mutation.error && (
        <Span className="text-sm text-destructive">
          {t("deliver.retryUnavailable")}
        </Span>
      )}
    </Div>
  );
}
