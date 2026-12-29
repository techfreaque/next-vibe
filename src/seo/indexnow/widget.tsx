"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { IndexNowStatus } from "./enum";

type Endpoint = typeof definition.POST;

export function IndexNowWidget({
  field,
}: {
  field: Endpoint["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<Endpoint>();
  const form = useWidgetForm<Endpoint>();
  const result = useWidgetValue<Endpoint>();
  const submitting = useWidgetIsSubmitting() === true;
  const { submitAndWait, onSubmit } = useWidgetContext();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const hasUrl = !!form.watch("url")?.trim();

  const run = async (dryRun: boolean, force = false): Promise<void> => {
    form.setValue("force", force, { shouldDirty: true });
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    if (!submitAndWait) {
      onSubmit?.();
      return;
    }
    try {
      await submitAndWait();
    } finally {
      form.setValue("dryRun", true, { shouldDirty: true });
      form.setValue("force", false, { shouldDirty: true });
    }
  };

  return (
    <WidgetShell layout="page" className="gap-4">
      {!responseOnly && (
        <WidgetHeader
          size="page"
          title={t("post.titleShort")}
          subtitle={t("widget.intro")}
        />
      )}
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="flex flex-col gap-4">
          <Div className="flex flex-col items-start gap-3">
            <TextFieldWidget
              fieldName="url"
              field={{ ...field.children.url, disabled: submitting }}
            />
            <Button
              type="button"
              disabled={submitting}
              onClick={() => void run(true)}
            >
              {submitting
                ? t("widget.working")
                : hasUrl
                  ? t("widget.checkUrl")
                  : t("widget.checkSitemap")}
            </Button>
          </Div>
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className="gap-2">
                {t("widget.submissionOptions")}
                <ChevronDown className="size-4" aria-hidden="true" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Div className="mt-2 flex flex-col items-start gap-3 rounded-lg border p-4">
                <P className="text-sm text-muted-foreground">
                  {t(hasUrl ? "widget.clearUrl" : "widget.submitHelp")}
                </P>
                <Div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting || hasUrl}
                    onClick={() => void run(false)}
                  >
                    {t("widget.submit")}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={submitting || hasUrl}
                      >
                        {t("post.fields.force.label")}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          {t("post.fields.force.label")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          {t("post.fields.force.description")}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>
                          {t("widget.cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => void run(false, true)}
                        >
                          {t("post.fields.force.label")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </Div>
              </Div>
            </CollapsibleContent>
          </Collapsible>
        </Div>
      )}

      {result?.status && !submitting && (
        <Div aria-live="polite" className="flex flex-col gap-3">
          <ResultBanner
            variant={
              result.status === IndexNowStatus.SUBMITTED ? "success" : "info"
            }
            title={result.urlStatus ? t(result.urlStatus) : t(result.status)}
            message={t("widget.indexingNote")}
          />
          <MetricGrid columns={3}>
            <MetricCard
              label={t("post.response.totalUrls")}
              value={result.totalUrls}
              wrapLabel
            />
            <MetricCard
              label={t("post.response.pendingUrls")}
              value={result.pendingUrls - result.submittedUrls}
              wrapLabel
            />
            <MetricCard
              label={t("post.response.submittedUrls")}
              value={result.submittedUrls}
              wrapLabel
            />
          </MetricGrid>
          <DetailGrid>
            <DetailField label={t("post.response.host")} value={result.host} />
            {result.checkedUrl && (
              <DetailField
                label={t("widget.checkedUrl")}
                value={result.checkedUrl}
              />
            )}
            {result.requests > 0 && (
              <DetailField
                label={t("post.response.requests")}
                value={result.requests}
              />
            )}
          </DetailGrid>
        </Div>
      )}
    </WidgetShell>
  );
}
