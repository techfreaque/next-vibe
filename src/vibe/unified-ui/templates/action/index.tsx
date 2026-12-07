"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { uiEndpointRefSchema } from "../../../core/definition/ui-binding";
import { ControlPanel } from "../control-panel";
import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import { ActionPageContext, ActionPreviewContext } from "./preview-context";

/**
 * Odoo-style action page: the control panel carries the breadcrumbs and the
 * action's name, the form sits on one sheet over a muted canvas. Widgets that
 * bring their own surface (`data-action-surface`) are the sheet; their page
 * header steps aside because the breadcrumbs already name the action.
 */
export function ActionTemplate(props: EndpointTemplateProps): JSX.Element {
  const { endpoint, locale, ui } = props;
  const action = uiEndpointRefSchema.safeParse({
    method: endpoint.method,
    path: endpoint.path,
  });
  const { t } = endpoint.scopedTranslation.scopedT(locale);
  const preview =
    ui.preview && ui.eligibility && action.success
      ? { action: action.data, title: t(ui.preview.title) }
      : null;

  const showAction =
    !props.pickerMode && props.state.kind !== "missing-argument";
  return (
    <ActionPageContext.Provider value={showAction}>
      <ActionPreviewContext.Provider value={preview}>
        {showAction ? (
          <Div
            data-tool-template="action"
            className="@container flex min-w-0 flex-1 flex-col"
          >
            <ControlPanel
              locale={locale}
              title={t(endpoint.titleShort ?? endpoint.title)}
            />
            <Div className="min-w-0 flex-1 bg-muted/40 px-2 pt-3 pb-24 @lg:px-4 @lg:pt-4 @lg:pb-8">
              <Div className="mx-auto w-full min-w-0 max-w-3xl [&:not(:has([data-action-surface]))]:rounded-sm [&:not(:has([data-action-surface]))]:border [&:not(:has([data-action-surface]))]:bg-card [&:not(:has([data-action-surface]))]:p-4 [&:not(:has([data-action-surface]))]:shadow-xs @md:[&:not(:has([data-action-surface]))]:p-6 [&:has([data-action-surface])]:max-w-none [&_header:has(~[data-action-surface])]:hidden [&_[data-action-surface]]:rounded-sm [&_[data-action-surface]]:shadow-xs [&_[data-field]_input]:bg-background [&_[data-field]_textarea]:bg-background [&_[data-field]_button[role=combobox]]:bg-background [&_[data-testid=endpoint-submit]]:min-h-10 @max-md:[&_[data-testid=endpoint-submit]]:w-full">
                <LegacyTemplate {...props}>{props.children}</LegacyTemplate>
              </Div>
            </Div>
          </Div>
        ) : (
          <LegacyTemplate {...props}>{props.children}</LegacyTemplate>
        )}
      </ActionPreviewContext.Provider>
    </ActionPageContext.Provider>
  );
}
