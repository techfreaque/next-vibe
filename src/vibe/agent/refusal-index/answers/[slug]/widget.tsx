"use client";

import { Div } from "next-vibe/ui/components/div";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AdultAnswers } from "./adult-answers";
import type definition from "./definition";
import { QuestionAnswersView } from "./view";

export function QuestionAnswersWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  if (data?.summary) {
    return (
      <WidgetShell>
        {data.locked ? (
          <AdultAnswers data={data} more={[]} locale={locale} user={user} />
        ) : (
          <QuestionAnswersView data={data} more={[]} locale={locale} />
        )}
      </WidgetShell>
    );
  }
  if (response?.success === false) {
    return (
      <AdminRecordDetail
        title={t("answers.question.title")}
        state={{
          kind: "error",
          title: t("answers.view.unavailable"),
          message: response.message,
        }}
      />
    );
  }
  if (interactive && !read?.isLoading) {
    return (
      <AdminRecordDetail
        title={t("answers.question.title")}
        subtitle={t("answers.question.description")}
      >
        <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4 @lg:flex-row @lg:items-end">
          <Div className="min-w-0 flex-1">
            <TextFieldWidget fieldName="slug" field={field.children.slug} />
          </Div>
          <SubmitButtonWidget<typeof definition.GET>
            field={{ text: "answers.view.whoAnswered" }}
          />
        </Div>
      </AdminRecordDetail>
    );
  }
  return (
    <AdminRecordDetail
      title={t("answers.question.title")}
      state={{ kind: "loading", label: t("answers.question.title") }}
    />
  );
}
