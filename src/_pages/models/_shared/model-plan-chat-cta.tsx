"use client";

import { createContext, type JSX, useContext } from "react";

import { Cta } from "../../story/_shared/marketing";

export interface ModelPlanChatOverride {
  href?: string;
  onClick?: () => void;
}

export const ModelPlanChatContext = createContext<ModelPlanChatOverride>({});

export function ModelPlanChatCta({
  href,
  label,
}: {
  href: string;
  label: string;
}): JSX.Element {
  const { href: experimentHref, onClick } = useContext(ModelPlanChatContext);
  return (
    <Cta href={experimentHref ?? href} label={label} onClick={onClick} />
  );
}
