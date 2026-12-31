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
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { QUESTION_SWITCHES } from "./definition";

/** The two switches for many questions, outside the shared list. */
export function QuestionsSwitchWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const chosen = useWidgetForm<typeof definition.PATCH>()?.watch("questions");
  const nothingChosen = interactive && !data && !chosen?.length;
  const switches = extractAllFields(field).filter(([key]) =>
    QUESTION_SWITCHES.some((candidate) => candidate === key),
  );
  return (
    <AdminForm
      title={t("questions.switch.title")}
      description={t("questions.switch.description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        nothingChosen ? undefined : (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "questions.patch.submit" }}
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
        <AdminFormSection title={t("questions.switch.titleShort")} columns={2}>
          {switches.map(([key, child]) => (
            <Div key={key} className="min-w-0">
              <BulkFieldInput name={key} field={child} optional />
            </Div>
          ))}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
