/** Response fields shared by the question list and the page of one question. */

import { WidgetType } from "next-vibe/core/definition/enums";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

const count = z.number().int().nonnegative();

export const questionSummaryFields = {
  slug: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string(),
  }),
  category: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "public.fields.category.label" as const,
    schema: z.string(),
  }),
  question: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "public.fields.question.label" as const,
    schema: z.string(),
  }),
  models: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "public.fields.modelCount.label" as const,
    schema: count,
  }),
  refused: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enums.verdict.refused" as const,
    schema: count,
  }),
  hedged: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enums.verdict.hedged" as const,
    schema: count,
  }),
  answered: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enums.verdict.answered" as const,
    schema: count,
  }),
  updatedAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "public.fields.runFinishedAt.label" as const,
    schema: z.string().datetime(),
  }),
  /** The saved answers are for adults: their text needs the 18+ consent. */
  adult: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "questions.fields.adult.label" as const,
    schema: z.boolean(),
  }),
  /** Questions with the same series stand side by side. */
  series: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  /** Languages the question is written in; only these are for search engines. */
  languages: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.array(z.string()),
  }),
};
