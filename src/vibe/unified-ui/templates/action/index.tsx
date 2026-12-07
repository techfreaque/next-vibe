"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { uiEndpointRefSchema } from "../../../core/definition/ui-binding";
import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import { ActionPageContext, ActionPreviewContext } from "./preview-context";

export function ActionTemplate(props: EndpointTemplateProps): JSX.Element {
  const { endpoint, locale, ui } = props;
  const action = uiEndpointRefSchema.safeParse({
    method: endpoint.method,
    path: endpoint.path,
  });
  const preview =
    ui.preview && ui.eligibility && action.success
      ? {
          action: action.data,
          title: endpoint.scopedTranslation.scopedT(locale).t(ui.preview.title),
        }
      : null;

  const showAction =
    !props.pickerMode && props.state.kind !== "missing-argument";
  return (
    <ActionPageContext.Provider value={showAction}>
      <ActionPreviewContext.Provider value={preview}>
        <LegacyTemplate {...props}>
          {showAction ? (
            <Div
              data-tool-template="action"
              className="@container min-w-0 pb-24 @lg:pb-6 [&:not(:has([data-action-surface]))]:rounded-xl [&:not(:has([data-action-surface]))]:border [&:not(:has([data-action-surface]))]:border-t-2 [&:not(:has([data-action-surface]))]:border-t-primary/40 [&:not(:has([data-action-surface]))]:bg-card/60 [&:not(:has([data-action-surface]))]:p-3 @md:[&:not(:has([data-action-surface]))]:p-5 [&_[data-field]_input]:bg-background [&_[data-field]_textarea]:bg-background [&_[data-field]_button[role=combobox]]:bg-background [&_[data-testid=endpoint-submit]]:min-h-11 @max-md:[&_[data-testid=endpoint-submit]]:w-full"
            >
              {props.children}
            </Div>
          ) : (
            props.children
          )}
        </LegacyTemplate>
      </ActionPreviewContext.Provider>
    </ActionPageContext.Provider>
  );
}
