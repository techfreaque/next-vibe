"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { useMemo } from "react";

import { DemoContext } from "@/_pages/_components/samples/demo-context";
import attention from "@/companies/attention/definition";
import { WorkspaceAttentionWidget } from "@/companies/attention/widget";
import stock from "@/inventory/stock/list/definition";
import { InventoryStockListWidget } from "@/inventory/stock/list/widget";
import tasks from "@/projects/task/list/definition";
import { TaskListWidget } from "@/projects/task/list/widget";

import { morningSamples } from "./samples/app-samples";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";

/** Three real screens on one morning: money, who is where, what runs out. */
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
    <Div className="grid lg:grid-cols-2">
      <Div className="lg:col-span-2 [&_*]:max-w-none">
        <DemoContext
          endpoint={attention.GET}
          data={samples.attention}
          locale={locale}
        >
          <WorkspaceAttentionWidget />
        </DemoContext>
      </Div>
      <DemoContext endpoint={tasks.GET} data={samples.projects} locale={locale}>
        <TaskListWidget />
      </DemoContext>
      <Div className="max-sm:hidden">
        <DemoContext
          endpoint={stock.GET}
          data={samples.inventory}
          locale={locale}
        >
          <InventoryStockListWidget />
        </DemoContext>
      </Div>
    </Div>
  );
}
