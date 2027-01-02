"use client";

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import {
  useWidgetForm,
  useWidgetLocale,
} from "../../../_shared/use-widget-context";
import { scopedTranslation } from "../i18n";
import {
  checkInput,
  type InputKind,
  inputKindOf,
  inputWords,
} from "./input-kind";

export interface InputNote {
  error?: string;
  hint?: string;
}

/** The words a form gives a field. */
export interface FieldWords {
  label?: string;
  description?: string;
  placeholder?: string;
}

/** The name of a value in the country of its record, where it has its own. */
export function countryLabel(
  kind: InputKind,
  country: string | null | undefined,
  label: string,
  locale: CountryLanguage,
): string {
  const key = inputWords(kind, country ?? undefined).label;
  return key ? scopedTranslation.scopedT(locale).t(key) : label;
}

/** What a field is called, shows while it is empty and says once it is left. */
export function useInputKind(fieldName: string | undefined): {
  noteOf: (
    value: string,
    state: { isTouched: boolean; isDirty: boolean },
  ) => InputNote;
  wordsOf: (words: FieldWords) => FieldWords;
} {
  const form = useWidgetForm();
  const locale: CountryLanguage = useWidgetLocale();
  const found = fieldName ? inputKindOf(fieldName) : undefined;
  const chosen = found ? String(form?.watch(found.countryField) ?? "") : "";
  const country = chosen || locale.split("-")[1];
  const wordsOf = (words: FieldWords): FieldWords => {
    if (!found) {
      return words;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const own = inputWords(found.kind, country);
    return {
      label: words.label && own.label ? t(own.label) : words.label,
      description:
        words.description && own.description
          ? t(own.description)
          : words.description,
      // A form that shows no example gets none.
      placeholder: words.placeholder && (own.placeholder ?? words.placeholder),
    };
  };
  const noteOf = (
    value: string,
    state: { isTouched: boolean; isDirty: boolean },
  ): InputNote => {
    // While the first value is being typed, say nothing.
    if (!found || (state.isDirty && !state.isTouched)) {
      return {};
    }
    const problem = checkInput(found.kind, value, country);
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
  return { noteOf, wordsOf };
}
