/**
 * Favorites Batch-Delete - Widget
 * Web: favorite ids input, submit, then a confirmation.
 * CLI/MCP/AI: one confirmation line.
 */

"use client";

import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function FavoritesDeleteBatchWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();

  if (responseOnly && (isCliPlatform(platform) || platform === Platform.MCP)) {
    return <Pre>{result?.success ? t("post.success.description") : ""}</Pre>;
  }

  return (
    <WidgetShell>
      <WidgetHeader
        title={t("post.title")}
        subtitle={t("post.description")}
        actions={
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" as const }}
          />
        }
      />
      <FormAlertWidget field={{}} />
      {!responseOnly && (
        <TextArrayFieldWidget fieldName="ids" field={field.children.ids} />
      )}
      {result?.success && (
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={t("post.success.description")}
        />
      )}
    </WidgetShell>
  );
}
