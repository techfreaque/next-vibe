"use client";

import { Button } from "next-vibe/ui/components/button";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export default function PublicCapAlertWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const data = useWidgetValue<typeof definitions.POST>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const submitting = useWidgetIsSubmitting();
  const submit = useWidgetOnSubmit();

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("quotaAlertTitle")}
        subtitle={t("description")}
        actions={
          interactive &&
          !responseOnly &&
          submit && (
            <Button
              type="button"
              data-testid="endpoint-submit"
              disabled={submitting}
              onClick={submit}
            >
              {t("action")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {data && (
        <MetricCard label={t("alertsSent")} value={String(data.alertsSent)} />
      )}
    </WidgetShell>
  );
}
