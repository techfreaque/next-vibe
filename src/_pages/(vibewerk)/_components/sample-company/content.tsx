"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";

import type { SampleStageProps } from "./stage";

/** What the stage shows. Loaded with the first stage a visitor opens. */
export default function SampleStageContent({
  company,
}: Omit<SampleStageProps, "className">): JSX.Element {
  return <Div data-sample-company={company} />;
}
