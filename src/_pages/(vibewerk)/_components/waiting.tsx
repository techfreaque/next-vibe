"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { useMemo } from "react";

import { DemoContext } from "@/_pages/_components/samples/demo-context";
import attention from "@/companies/attention/definition";
import { WorkspaceAttentionWidget } from "@/companies/attention/widget";

import { attentionSample } from "./samples/app-samples";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";

/** What waits for the owner, as on the start page of the program. */
export default function Waiting({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const waiting = useMemo(
    () => attentionSample(samplesTranslation.scopedT(locale).t, locale),
    [locale],
  );
  return (
    <Div className="[&_*]:max-w-none">
      <DemoContext endpoint={attention.GET} data={waiting} locale={locale}>
        <WorkspaceAttentionWidget />
      </DemoContext>
    </Div>
  );
}
