"use client";

import { Div } from "next-vibe/ui/components/div";
import { extractAllFields } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  BulkEditNothingChosen,
  BulkEditSummary,
} from "next-vibe/unified-ui/templates/collection/bulk-edit";
import { BulkFieldInput } from "next-vibe/unified-ui/templates/collection/bulk-field";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

/** Characters of an answer in a chat or on the command line. */
const PREVIEW_CHARS = 160;

/** The answers in a chat or on the command line; the app shows the shared list. */
export function SavedAnswersWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <CollectionResult
      title={`${t("samples.get.title")}${data ? ` (${String(data.total)})` : ""}`}
      description={t("samples.get.description")}
      empty={t("samples.get.empty")}
      emptyHint={t("samples.get.emptyHint")}
      rows={(data?.answers ?? []).map((answer) => ({
        id: answer.id,
        title: `${answer.modelName}: ${t(answer.verdict)}`,
        facts: [
          answer.answer.length > PREVIEW_CHARS
            ? `${answer.answer.slice(0, PREVIEW_CHARS)}…`
            : answer.answer,
          t(answer.state),
          answer.id,
        ],
      }))}
    />
  );
}

/** What the public sees of the chosen answers, outside the shared list. */
export function AnswerStateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const ids = useWidgetForm<typeof definition.POST>()?.watch("ids");
  const nothingChosen = interactive && !data && !ids?.length;
  const state = extractAllFields(field).filter(([key]) => key === "state");
  return (
    <AdminForm
      title={t("samples.title")}
      description={t("samples.description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        nothingChosen ? undefined : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "samples.submit" }}
          />
        )
      }
      result={
        data ? (
          <BulkEditSummary results={data.results} locale={locale} />
        ) : undefined
      }
    >
      {nothingChosen ? (
        <BulkEditNothingChosen
          locale={locale}
          onOpenList={(): void => {
            void import("./definition").then(({ default: endpoints }) => {
              push(endpoints.GET, {});
              return undefined;
            });
          }}
        />
      ) : (
        <AdminFormSection title={t("samples.titleShort")}>
          {state.map(([key, child]) => (
            <Div key={key} className="min-w-0">
              <BulkFieldInput name={key} field={child} />
            </Div>
          ))}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
