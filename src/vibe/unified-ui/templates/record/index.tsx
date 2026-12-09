"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import { RecordStatusProvider } from "./declared-status";
import { RecordPageContext } from "./page-context";

/**
 * Record pages render inside the page frame: its control panel carries the
 * breadcrumbs, and a widget that renders the full form view
 * (`RecordFormView`) names the record there. Padding and the sheet width
 * come from the frame, so this template adds no chrome of its own. A
 * definition with `ui.status` gets its statusbar in the panel's second row.
 */
export function RecordTemplate(props: EndpointTemplateProps): JSX.Element {
  const showRecord =
    !props.pickerMode && props.state.kind !== "missing-argument";
  return (
    <RecordPageContext.Provider value={showRecord}>
      <RecordStatusProvider
        endpoint={props.endpoint}
        status={showRecord ? props.ui.status : undefined}
        data={props.data}
        locale={props.locale}
      >
        {/* One tree for both states, so a filled picker never remounts the page. */}
        <Div
          data-tool-template={showRecord ? "record" : undefined}
          className={
            showRecord
              ? "@container flex min-w-0 flex-1 flex-col [&_h1]:[overflow-wrap:anywhere] [&_[role=tablist]]:max-w-full [&_[role=tablist]]:overflow-x-auto"
              : "contents"
          }
        >
          <LegacyTemplate {...props}>{props.children}</LegacyTemplate>
        </Div>
      </RecordStatusProvider>
    </RecordPageContext.Provider>
  );
}
