"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import { DashboardTemplateContext } from "./context";

export function DashboardTemplate(props: EndpointTemplateProps): JSX.Element {
  if (props.pickerMode) {
    return <LegacyTemplate {...props} />;
  }
  return (
    <DashboardTemplateContext.Provider value>
      <Div
        className="flex min-w-0 flex-1 flex-col rounded-xl bg-muted/35"
        data-ui-template="dashboard"
      >
        <LegacyTemplate {...props} />
      </Div>
    </DashboardTemplateContext.Provider>
  );
}
