"use client";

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
      <LegacyTemplate {...props} />
    </CollectionPageContext.Provider>
  );
}

/** Uses the regular EndpointRenderer as its widget and form context boundary. */
export function CollectionCanvas(props: DefinitionWorkspaceProps): JSX.Element {
  const Controls = props.plan.controls;
  const canvas = <DefinitionWorkspace {...props} />;
  return Controls ? <Controls>{canvas}</Controls> : canvas;
}
