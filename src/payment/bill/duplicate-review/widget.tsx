"use client";

import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function BillDuplicateReviewRunWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <WidgetShell layout="page">
      <FormAlertWidget field={{}} />
      {data && (
        <P>
          {t("duplicates.companiesReviewed")} {data.reviewed}
        </P>
      )}
    </WidgetShell>
  );
}
