"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetOnSubmit,
} from "../../../_shared/use-widget-context";
import { scopedTranslation } from "../../../hooks/i18n";

/**
 * "Show me first" beside the action itself, for forms whose request has a
 * preview flag. The action leads once a preview is on the screen.
 */
export function PreviewSubmitWidget({
  fieldName,
  action,
  previewed,
}: {
  /** The boolean request field that means "only look, change nothing". */
  fieldName: string;
  /** Translated name of the real action, e.g. "Book now". */
  action: string;
  /** The result on the screen is a preview. */
  previewed: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm<CreateApiEndpointAny>();
  const onSubmit = useWidgetOnSubmit();
  const isDisabled = useWidgetDisabled();
  const isSubmitting = useWidgetIsSubmitting();
  if (!form || !onSubmit || isDisabled) {
    return null;
  }
  const run = (preview: boolean): void => {
    form.setValue(fieldName, preview, { shouldDirty: true });
    onSubmit();
  };
  return (
    <Div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant={previewed ? "outline" : "default"}
        disabled={isSubmitting}
        onClick={() => run(true)}
      >
        {t("widgets.endpointRenderer.showMeFirst")}
      </Button>
      <Button
        type="button"
        data-testid="endpoint-submit"
        variant={previewed ? "default" : "outline"}
        disabled={isSubmitting}
        onClick={() => run(false)}
      >
        {action}
      </Button>
    </Div>
  );
}
