"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { useChosenField } from "./chosen-field";
import { type Field, FIELDS } from "./sample-data";
import { SampleTabs } from "./sample-tabs";
import { SampleTool } from "./sample-tool";

export const SECURITY_ID = "security";

/** The visitor picks a field and sees a sentence and the tool it leads to. */
export function FieldPicker({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { field: chosen, choose } = useChosenField();
  return (
    <SampleTabs
      value={chosen}
      onChange={(id) => {
        const next = FIELDS.find((field) => field === id);
        if (next) {
          choose(next);
        }
      }}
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
      <P className="mt-1 max-w-4xl text-xl leading-snug font-medium text-pretty md:text-2xl">
        {t(`cases.groups.${field}.sentence`)}
      </P>
      <P className="mt-5 mb-2 text-sm text-muted-foreground">
        {t("cases.get")}
      </P>
      <Div className="overflow-hidden rounded-md border border-border bg-card">
        <SampleTool locale={locale} field={field} />
      </Div>
      <Div className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-2">
        {(["first", "second"] as const).map((item) => (
          <Div key={item} className="border-t border-border pt-5">
            <P className="text-lg leading-snug font-semibold text-balance">
              {t(`cases.groups.${field}.${item}.title`)}
            </P>
            <P className="mt-2 text-base leading-relaxed text-pretty text-muted-foreground">
              {t(`cases.groups.${field}.${item}.text`)}
            </P>
            {field === "security" && item === "second" && (
              <Link
                href={`#${SECURITY_ID}`}
                className="inline-flex min-h-11 items-center text-base text-primary underline underline-offset-4"
              >
                {t("cases.toSecurity")}
              </Link>
            )}
          </Div>
        ))}
      </Div>
    </>
  );
}
