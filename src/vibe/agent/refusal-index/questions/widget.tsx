"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX } from "react";

import type definition from "./definition";

/** The questions in a chat or on the command line; the app shows the shared list. */
export function QuestionsWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <CollectionResult
      title={`${t("questions.get.title")}${data ? ` (${String(data.total)})` : ""}`}
      description={t("questions.get.description")}
      empty={t("questions.widget.empty.title")}
      emptyHint={t("questions.widget.empty.hint")}
      rows={(data?.questions ?? []).map((question) => ({
        id: question.id,
        title: question.textEn,
        facts: [
          question.slug,
          `${t("enums.verdict.refused")} ${String(question.refused)}`,
          `${t("enums.verdict.hedged")} ${String(question.hedged)}`,
          `${t("enums.verdict.answered")} ${String(question.answered)}`,
          t(
            question.visible
              ? "questions.get.fields.show.shown"
              : "questions.get.fields.show.hidden",
          ),
          t(
            question.active
              ? "questions.get.fields.status.active"
              : "questions.get.fields.status.inactive",
          ),
          question.adult ? "18+" : null,
          question.hiddenAnswers > 0
            ? `${t("questions.fields.hiddenAnswers.label")}: ${String(question.hiddenAnswers)}`
            : null,
        ],
      }))}
    />
  );
}
