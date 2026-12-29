"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { H2, P } from "next-vibe/ui/components/typography";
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

import { scopedTranslation as lifecycleTranslation } from "../i18n";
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
  const { t: tLifecycle } = lifecycleTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(stableIntlLocale(locale));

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
          <Div className="flex flex-col gap-2">
            <H2 className="border-0 pb-0 text-base font-semibold">
              {t("journeys")}
            </H2>
            <P className="text-sm text-muted-foreground">{t("activeHelp")}</P>
            {data.journeys.length === 0 && (
              <EmptyBlock title={t("noJourneys")} />
            )}
            {data.journeys.map((journey) => (
              <SectionGroup
                key={journey.journey}
                title={tLifecycle(journey.journey)}
                subtitle={t("activeCount", {
                  count: number.format(journey.active),
                })}
                collapsible={canAct}
                defaultOpen={!canAct}
                className="[&>div:first-child_span]:shrink [&>div:first-child_span]:break-words"
              >
                <DetailGrid columns={3} className="grid-cols-2">
                  <DetailField
                    label={t("steps")}
                    value={number.format(journey.steps)}
                  />
                  <DetailField
                    label={t("enrolled")}
                    value={number.format(journey.enrolled)}
                  />
                  <DetailField
                    label={tLifecycle("enums.enrollmentStatus.active")}
                    value={number.format(journey.active)}
                  />
                  <DetailField
                    label={tLifecycle("enums.enrollmentStatus.completed")}
                    value={number.format(journey.completed)}
                  />
                  <DetailField
                    label={tLifecycle("enums.enrollmentStatus.exited")}
                    value={number.format(journey.exited)}
                  />
                  <DetailField
                    label={tLifecycle("enums.exitReason.goalMet")}
                    value={number.format(journey.converted)}
                  />
                  <DetailField
                    label={tLifecycle("enums.exitReason.unsubscribed")}
                    value={number.format(journey.unsubscribed)}
                  />
                  <DetailField
                    label={t("sent")}
                    value={number.format(journey.sent)}
                  />
                  <DetailField
                    label={t("sent24h")}
                    value={number.format(journey.sent24h)}
                  />
                  <DetailField
                    label={t("paid")}
                    value={number.format(journey.attributedPaid)}
                  />
                </DetailGrid>
              </SectionGroup>
            ))}
          </Div>
        </>
      )}
    </WidgetShell>
  );
}
