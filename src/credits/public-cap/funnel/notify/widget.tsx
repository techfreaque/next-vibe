"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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

/** Admin/cron view: send the due "free capacity is back" mails now. */
export default function FreeTierNotifyWidget(): JSX.Element {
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
        title={t("title")}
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
        <Div className="grid grid-cols-2 gap-3">
          <MetricCard label={t("sent")} value={String(data.sent)} />
          <MetricCard label={t("skipped")} value={String(data.skipped)} />
        </Div>
      )}
    </WidgetShell>
  );
}
