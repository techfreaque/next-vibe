"use client";

import { Div } from "next-vibe/ui/components/div";
import { createContext, type JSX, useContext } from "react";

import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";

const ReportTemplateContext = createContext(false);

export function useReportTemplate(): boolean {
  return useContext(ReportTemplateContext);
}

export function ReportTemplate(props: EndpointTemplateProps): JSX.Element {
  if (props.pickerMode) {
    return <LegacyTemplate {...props} />;
  }
  return (
    <ReportTemplateContext.Provider value>
      <Div
        className="flex min-w-0 flex-1 flex-col rounded-xl border border-border/70 bg-card"
        data-ui-template="report"
      >
        <LegacyTemplate {...props} />
      </Div>
    </ReportTemplateContext.Provider>
  );
}
