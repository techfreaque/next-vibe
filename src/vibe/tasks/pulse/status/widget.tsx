"use client";

import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX } from "react";

import { SenseDashboardWidget } from "../../../dataflow/dashboard/widget/dashboard";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "../../../unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "../../../unified-ui/widgets/interactive/form-alert/widget";
import type definition from "./definition";

export function PulseStatusWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const submitting = useWidgetIsSubmitting();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={t("get.description")}
        actions={
          interactive &&
          read && (
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full @lg:w-auto"
              disabled={submitting}
              onClick={() => void read.refetch()}
            >
              {t("get.widget.refresh")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {data ? (
        <SenseDashboardWidget inline />
      ) : (
        response?.success !== false && <LoadingBlock message={t("get.title")} />
      )}
    </WidgetShell>
  );
}
