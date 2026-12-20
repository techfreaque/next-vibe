"use client";

import { Div } from "next-vibe/ui/components/div";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function CortexExistsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();

  if (responseOnly) {
    return (
      <Pre>
        {result?.results
          .map((entry) =>
            entry.exists
              ? entry.resolvedPath
              : `${entry.path} (${t("post.unavailable")})`,
          )
          .join("\n")}
      </Pre>
    );
  }

  return (
    <WidgetShell>
      <WidgetHeader
        title={t("post.title")}
        subtitle={t("post.description")}
        actions={
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.submit" }}
          />
        }
      />
      <TextArrayFieldWidget fieldName="paths" field={field.children.paths} />
      <FormAlertWidget field={{}} />
      {result?.results.map((entry) => (
        <Div
          key={entry.path}
          className="flex items-center justify-between gap-2"
        >
          <Span className="break-all font-mono">
            {entry.exists ? entry.resolvedPath : entry.path}
          </Span>
          <Span className={entry.exists ? undefined : "text-muted-foreground"}>
            {entry.exists ? t("post.available") : t("post.unavailable")}
          </Span>
        </Div>
      ))}
    </WidgetShell>
  );
}
