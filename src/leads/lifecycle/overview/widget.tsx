"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { SendingStatus } from "./sending-status";

export function LifecycleOverviewWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const mutations = useWidgetEndpointMutations();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const canAct = interactive && !responseOnly;
  const { t } = scopedTranslation.scopedT(locale);

  const openSettings = async (): Promise<void> => {
    const { default: settings } = await import("../settings/definition");
    push(settings.POST, {
      renderInModal: true,
      popNavigationOnSuccess: 1,
      onSuccessCallback: () => {
        void apiClient.refetchEndpointVariants(definition.GET, logger);
      },
    });
  };

  const previewEnrollment = async (): Promise<void> => {
    const { default: backfill } = await import("../backfill/definition");
    push(backfill.POST, { data: { dryRun: true }, renderInModal: true });
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        actions={
          canAct && (
            <Div className="flex min-w-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={previewEnrollment}
                disabled={!data}
              >
                {t("preview")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={openSettings}
                disabled={!data}
              >
                {t("settings")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => mutations?.read?.refetch?.()}
                aria-label={t("refresh")}
                title={t("refresh")}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
              </Button>
            </Div>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {!data ? (
        !response && <LoadingBlock announce message={t("loading")} />
      ) : (
        <>
          <SendingStatus data={data} canAct={canAct} />
          {data.journeys.length === 0 && <EmptyBlock title={t("noJourneys")} />}
          {data.view && <SenseDashboardWidget inline />}
        </>
      )}
    </WidgetShell>
  );
}
