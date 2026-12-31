"use client";

import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";
import { QuestionList } from "./question-list";

export function QuestionListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("answers.title")}
        state={
          response?.success === false
            ? {
                kind: "error",
                title: t("answers.view.unavailable"),
                message: response.message,
              }
            : { kind: "loading", label: t("answers.title") }
        }
      />
    );
  }
  return (
    <WidgetShell>
      <QuestionList questions={data.questions} locale={locale} />
    </WidgetShell>
  );
}
