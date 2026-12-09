"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import { LegacyTemplate } from "../states/legacy-template";
import type { EndpointTemplateProps } from "../types";
import {
  DefinitionWorkspace,
  type DefinitionWorkspaceProps,
} from "./definition-workspace";
import { CollectionPageContext } from "./page-context";

export { useCollectionPage } from "./page-context";

export function CollectionTemplate(props: EndpointTemplateProps): JSX.Element {
  const bare = props.pickerMode || props.state.kind === "missing-argument";
  return (
    <CollectionPageContext.Provider value={!props.pickerMode}>
      <LegacyTemplate {...props}>
        {/* One tree for both states, so a filled picker never remounts the list. */}
        <Div
          data-tool-template={bare ? undefined : "collection"}
          className={
            bare
              ? "contents"
              : // Every collection sits straight on the page body: the frame owns
                // padding and width, no card around the list.
                "@container flex min-w-0 flex-1 flex-col [&_table]:w-full [&_thead]:border-b [&_thead_th]:text-xs [&_tbody_tr:focus-within]:relative [&_tbody_tr:focus-within]:outline [&_tbody_tr:focus-within]:-outline-offset-2 [&_tbody_tr:focus-within]:outline-ring"
          }
        >
          {props.children}
        </Div>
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
