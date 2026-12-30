"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as formTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useState } from "react";

import settingsDefinition from "../settings/definition";
import definition, {
  type LifecycleOverviewGetResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export function SendingStatus({
  data,
  canAct,
}: {
  data: LifecycleOverviewGetResponseOutput;
  canAct: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tForm } = formTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  const { create } = useEndpoint(settingsDefinition, {}, logger, user);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>();
  const paused = data.paused;
  const noSends = !paused && data.maxSendsPerRun === 0;
  const action = paused ? t("resume") : t("pause");

  const changeSending = (): void => {
    setError(undefined);
    create.form.reset({ paused: !paused });
    void create.submitForm({
      onSuccess: ({ responseData }) => {
        apiClient.updateEndpointData(definition.GET, logger, (current) =>
          current?.success
            ? {
                ...current,
                data: { ...current.data, paused: responseData.currentPaused },
              }
            : current,
        );
        void apiClient.refetchEndpointVariants(definition.GET, logger);
      },
      onError: ({ error: failure }) => setError(failure.message ?? null),
    });
  };

  return (
    <Div className="flex flex-col gap-2" aria-live="polite">
      <ResultBanner
        variant={paused || noSends ? "warning" : "info"}
        title={t(
          paused ? "pausedTitle" : noSends ? "noSendsTitle" : "runningTitle",
        )}
        message={t(
          paused ? "pausedBody" : noSends ? "noSendsBody" : "runningBody",
        )}
        className="[&>div]:w-full"
      >
        <Div className="flex w-full min-w-0 flex-col items-start gap-3">
          <DetailGrid
            columns={3}
            className="w-full grid-cols-2 @3xl:grid-cols-4"
          >
            <DetailField
              label={t("interval")}
              value={number.format(data.minHoursBetweenEmails)}
            />
            <DetailField
              label={t("sendLimit")}
              value={number.format(data.maxSendsPerRun)}
            />
            <DetailField
              label={t("window")}
              value={number.format(data.autoEnrollWindowDays)}
            />
            <DetailField
              label={t("consent")}
              value={
                data.requireUserMarketingConsent
                  ? t("consentOn")
                  : t("consentOff")
              }
            />
          </DetailGrid>
          {canAct && (
            <>
              <Button
                type="button"
                variant="outline"
                aria-haspopup="dialog"
                disabled={create.isSubmitting}
                onClick={() => setDialogOpen(true)}
              >
                {create.isSubmitting ? t("saving") : action}
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="w-[calc(100%-2rem)] rounded-lg">
                  <DialogHeader>
                    <DialogTitle className="pe-5">{action}</DialogTitle>
                    <DialogDescription>
                      {paused ? t("resumeHelp") : t("pauseHelp")}
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                    >
                      {tForm("widgets.endpointRenderer.cancel")}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setDialogOpen(false);
                        changeSending();
                      }}
                    >
                      {action}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
        </Div>
      </ResultBanner>
      {error !== undefined && (
        <ResultBanner
          variant="danger"
          title={t("saveError")}
          message={error ?? undefined}
        />
      )}
    </Div>
  );
}
