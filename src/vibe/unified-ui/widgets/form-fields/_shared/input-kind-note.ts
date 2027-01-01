"use client";

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import {
  useWidgetForm,
  useWidgetLocale,
} from "../../../_shared/use-widget-context";
import { scopedTranslation } from "../i18n";
import { checkInput, inputKindOf } from "./input-kind";

export interface InputNote {
  error?: string;
  hint?: string;
}

/** What stands under a field once somebody has left it, from its name's kind. */
export function useInputKindNote(
  fieldName: string | undefined,
): (
  value: string,
  state: { isTouched: boolean; isDirty: boolean },
) => InputNote {
  const form = useWidgetForm();
  const locale: CountryLanguage = useWidgetLocale();
  const found = fieldName ? inputKindOf(fieldName) : undefined;
  const chosen = found ? String(form?.watch(found.countryField) ?? "") : "";
  return (value, state) => {
    // While the first value is being typed, say nothing.
    if (!found || (state.isDirty && !state.isTouched)) {
      return {};
    }
    const problem = checkInput(
      found.kind,
      value,
      chosen || locale.split("-")[1],
    );
    if (!problem) {
      return {};
    }
    const { t } = scopedTranslation.scopedT(locale);
    const text = t(problem.key, {
      example: problem.example,
      country: problem.country
        ? (new Intl.DisplayNames([locale.split("-")[0] ?? "en"], {
            type: "region",
          }).of(problem.country) ?? problem.country)
        : "",
    });
    return problem.level === "error" ? { error: text } : { hint: text };
  };
}
