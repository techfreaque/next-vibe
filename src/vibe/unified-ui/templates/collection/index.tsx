"use client";

import { Div } from "next-vibe/ui/components/div";
import { createContext, type JSX, useContext } from "react";

import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import {
  DefinitionWorkspace,
  type DefinitionWorkspaceProps,
} from "./definition-workspace";

const CollectionPageContext = createContext(false);

export function useCollectionPage(): boolean {
  return useContext(CollectionPageContext);
}

export function CollectionTemplate(props: EndpointTemplateProps): JSX.Element {
  return (
    <CollectionPageContext.Provider value={!props.pickerMode}>
      <LegacyTemplate {...props}>
        {props.pickerMode || props.state.kind === "missing-argument" ? (
          props.children
        ) : (
          <Div
            data-tool-template="collection"
            className="@container min-w-0 [&:not(:has([data-collection-workspace]))]:rounded-xl [&:not(:has([data-collection-workspace]))]:border [&:not(:has([data-collection-workspace]))]:bg-card/30 [&:not(:has([data-collection-workspace]))]:p-2 @md:[&:not(:has([data-collection-workspace]))]:p-4 [&_table]:w-full [&_thead]:border-b [&_thead_th]:text-xs [&_tbody_tr:focus-within]:relative [&_tbody_tr:focus-within]:outline [&_tbody_tr:focus-within]:-outline-offset-2 [&_tbody_tr:focus-within]:outline-ring"
          >
            {props.children}
          </Div>
        )}
      </LegacyTemplate>
    </CollectionPageContext.Provider>
  );
}

/** Uses the regular EndpointRenderer as its widget and form context boundary. */
export function CollectionCanvas(props: DefinitionWorkspaceProps): JSX.Element {
  const Controls = props.plan.controls;
  const canvas = <DefinitionWorkspace {...props} />;
  return Controls ? <Controls>{canvas}</Controls> : canvas;
}
