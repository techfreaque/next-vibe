"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { DeferredVisual } from "@/_pages/(unbottled)/story/_components/deferred-visual";
import { DemoContext } from "@/_pages/(unbottled)/story/_components/demo-context";
import contractList from "@/contracts/list/definition";
import { ContractsWidget } from "@/contracts/list/widget";
import estimateList from "@/payment/estimate/list/definition";
import { EstimateListWidget } from "@/payment/estimate/list/widget";
import taskList from "@/projects/task/list/definition";
import { TaskListWidget } from "@/projects/task/list/widget";

import { scopedTranslation } from "../i18n";
import {
  contracts,
  type Field,
  FIELDS,
  findings,
  openJobs,
  quotes,
} from "./sample-data";
import { SampleTabs } from "./sample-tabs";

/** The visitor picks a field and sees a sentence and the tool it leads to. */
export function FieldPicker({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SampleTabs
      label={t("cases.pick")}
      className="grid-cols-2 md:grid-cols-4"
      tabs={FIELDS.map((field) => ({
        id: field,
        name: t(`cases.groups.${field}.name`),
        hint: t(`cases.groups.${field}.hook`),
        content: <FieldSample locale={locale} field={field} />,
      }))}
    />
  );
}

function FieldSample({
  locale,
  field,
}: {
  locale: CountryLanguage;
  field: Field;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <>
      <P className="text-sm text-muted-foreground">{t("cases.say")}</P>
      <P className="mt-1 text-xl leading-snug font-medium text-pretty md:text-2xl">
        {t(`cases.groups.${field}.sentence`)}
      </P>
      <P className="mt-5 mb-2 text-sm text-muted-foreground">
        {t("cases.get")}
      </P>
      <Div className="overflow-hidden rounded-md border border-border bg-card">
        <DeferredVisual placeholderClassName="min-h-[19rem]">
          <FieldTool locale={locale} field={field} />
        </DeferredVisual>
      </Div>
      <P className="mt-3 text-sm text-muted-foreground">
        {t("cases.included", {
          module: t(`cases.groups.${field}.module`),
        })}
      </P>
      <Div className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-2">
        {(["first", "second"] as const).map((item) => (
          <Div key={item} className="border-t border-border pt-5">
            <P className="text-lg leading-snug font-semibold text-balance">
              {t(`cases.groups.${field}.${item}.title`)}
            </P>
            <P className="mt-2 text-base leading-relaxed text-pretty text-muted-foreground">
              {t(`cases.groups.${field}.${item}.text`)}
            </P>
          </Div>
        ))}
      </Div>
    </>
  );
}

/** The real list each field works with. */
function FieldTool({
  locale,
  field,
}: {
  locale: CountryLanguage;
  field: Field;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  switch (field) {
    case "trade":
      return (
        <DemoContext
          endpoint={estimateList.GET}
          data={quotes()}
          locale={locale}
        >
          <EstimateListWidget />
        </DemoContext>
      );
    case "firm":
      return (
        <DemoContext
          endpoint={contractList.GET}
          data={contracts(t)}
          locale={locale}
        >
          <ContractsWidget />
        </DemoContext>
      );
    default:
      return (
        <DemoContext
          endpoint={taskList.GET}
          data={field === "office" ? openJobs(t) : findings(t)}
          locale={locale}
        >
          <TaskListWidget />
        </DemoContext>
      );
  }
}
