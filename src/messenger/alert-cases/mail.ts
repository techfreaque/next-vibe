import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { renderInternalMail } from "../internal-mail";
import { scopedTranslation } from "./i18n";
import type { AlertComposer, AlertReport } from "./report";

/** The one mail layout for every alert. */
export function renderAlertMail(
  report: AlertReport & { note?: string | null },
  locale: CountryLanguage,
  tag: AlertComposer["tag"],
  solved: boolean,
): { subject: string; text: string; jsx: JSX.Element } {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    subject: `[${tag}] ${report.subject}`,
    ...renderInternalMail({
      locale,
      headline: report.summary,
      figures: report.effects.map(({ label, value, normal }) => ({
        label,
        value,
        comparison: normal && t("mail.normal", { value: normal }),
      })),
      cause: {
        title: t(report.cause.counted ? "mail.causeCounted" : "mail.cause"),
        text: report.cause.text,
        proof: report.cause.proof,
      },
      steps: {
        title: t("mail.steps"),
        items: report.steps.map((step) => ({
          title: step.done ? t("mail.done", { step: step.title }) : step.title,
          text: step.effect,
          command: step.command,
          link: step.link,
          undo: step.undo && t("mail.undo", { how: step.undo }),
        })),
      },
      closing: [
        ...(report.note ? [{ title: t("mail.note"), text: report.note }] : []),
        ...(report.ifNothing
          ? [{ title: t("mail.ifNothing"), text: report.ifNothing }]
          : []),
        {
          title: t("mail.next"),
          text: t(solved ? "mail.nextSolved" : "mail.nextOpen"),
        },
      ],
      tables: report.tables,
      details: report.details.map(({ label, value, normal }) => ({
        label,
        value,
        comparison: normal,
      })),
    }),
  };
}
