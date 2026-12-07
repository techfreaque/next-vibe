"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { ControlPanel } from "../control-panel";
import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import { RecordPageContext } from "./page-context";

/**
 * Every record page gets the Odoo control panel with its breadcrumbs. A
 * widget that renders the full form view (`RecordFormView`) brings its own
 * panel with the record name, so the generic one steps aside.
 */
export function RecordTemplate(props: EndpointTemplateProps): JSX.Element {
  const showRecord =
    !props.pickerMode && props.state.kind !== "missing-argument";
  const { t } = props.endpoint.scopedTranslation.scopedT(props.locale);
  const title = t(props.endpoint.titleShort ?? props.endpoint.title);
  return (
    <RecordPageContext.Provider value={showRecord}>
      {showRecord ? (
        <Div
          data-tool-template="record"
          className="@container flex min-w-0 flex-1 flex-col [&:has([data-record-form])>[data-record-default-panel]]:hidden"
        >
          <Div data-record-default-panel="" className="min-w-0">
            <ControlPanel locale={props.locale} title={title} />
          </Div>
          <Div className="flex min-w-0 flex-1 flex-col pb-24 @lg:pb-6 [&:has([data-record-form])]:pb-0 [&:not(:has([data-record-form]))]:px-3 @md:[&:not(:has([data-record-form]))]:px-4 [&_h1]:[overflow-wrap:anywhere] [&_[role=tablist]]:max-w-full [&_[role=tablist]]:overflow-x-auto">
            <LegacyTemplate {...props}>{props.children}</LegacyTemplate>
          </Div>
        </Div>
      ) : (
        <LegacyTemplate {...props}>{props.children}</LegacyTemplate>
      )}
    </RecordPageContext.Provider>
  );
}
