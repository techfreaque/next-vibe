"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import { RecordPageContext } from "./page-context";

export function RecordTemplate(props: EndpointTemplateProps): JSX.Element {
  const showRecord =
    !props.pickerMode && props.state.kind !== "missing-argument";
  return (
    <RecordPageContext.Provider value={showRecord}>
      <LegacyTemplate {...props}>
        {showRecord ? (
          <Div
            data-tool-template="record"
            className="@container min-w-0 pb-24 @lg:pb-6 [&:not(:has([data-record-header]))]:rounded-xl [&:not(:has([data-record-header]))]:border [&:not(:has([data-record-header]))]:bg-card/50 [&:not(:has([data-record-header]))]:p-3 @md:[&:not(:has([data-record-header]))]:p-5 [&_h1]:[overflow-wrap:anywhere] [&_h1]:font-semibold [&_h1]:tracking-tight [&_[role=tablist]]:max-w-full [&_[role=tablist]]:overflow-x-auto"
          >
            {props.children}
          </Div>
        ) : (
          props.children
        )}
      </LegacyTemplate>
    </RecordPageContext.Provider>
  );
}
