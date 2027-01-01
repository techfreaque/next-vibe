"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { useMemo } from "react";

import { DemoContext } from "@/_pages/_components/samples/demo-context";
import attention from "@/companies/attention/definition";
import { WorkspaceAttentionWidget } from "@/companies/attention/widget";
import tasks from "@/projects/task/list/definition";
import { TaskListWidget } from "@/projects/task/list/widget";

import { morningSamples } from "./samples/app-samples";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";

/** Two real screens on one morning: what waits for the owner, who is where. */
export default function Morning({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const samples = useMemo(
    () => morningSamples(samplesTranslation.scopedT(locale).t),
    [locale],
  );
  return (
    <Div className="[&_*]:max-w-none">
      <DemoContext
        endpoint={attention.GET}
        data={samples.attention}
        locale={locale}
      >
        <WorkspaceAttentionWidget />
      </DemoContext>
      <DemoContext endpoint={tasks.GET} data={samples.projects} locale={locale}>
        <TaskListWidget />
      </DemoContext>
    </Div>
  );
}
