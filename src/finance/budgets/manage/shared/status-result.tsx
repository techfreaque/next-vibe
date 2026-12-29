"use client";

import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "../[id]/use/definition";

export function BudgetStatusResult(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <>
      <FormAlertWidget field={{}} />
      {data && (
        <Span>
          {t(data.status === "ACTIVE" ? "status.ACTIVE" : "status.ARCHIVED")}
        </Span>
      )}
    </>
  );
}
