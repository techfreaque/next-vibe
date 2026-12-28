import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import {
  type InternalMailContent,
  renderInternalMail,
} from "@/messenger/internal-mail";

import type { CancellationAlert } from "./compose";
import { scopedTranslation } from "./i18n";

export function renderChurnMail(
  alert: CancellationAlert,
  locale: CountryLanguage,
): { jsx: JSX.Element; text: string } {
  const { t } = scopedTranslation.scopedT(locale);
  const content: InternalMailContent = {
    locale,
    headline: alert.summary,
    figures: alert.figures,
    sections: [
      {
        title: alert.why.title,
        paragraphs: [
          ...(alert.why.reason ? [alert.why.reason] : []),
          ...alert.why.quotes.map(({ label, value }) =>
            t("customerQuote", { label, value }),
          ),
        ],
      },
      {
        title: alert.issues.title,
        paragraphs: [
          ...(alert.issues.rows.length
            ? alert.issues.rows.map(({ label, value }) => `${label} · ${value}`)
            : [alert.issues.empty]),
          ...(alert.partial ? [alert.partial] : []),
        ],
      },
    ],
    tables: [
      ...(alert.mediaTables ?? []),
      {
        title: t("linkedBugs"),
        columns: ["", t("taskStatus")],
        rows: alert.bugTasks.map(({ label, href, status }) => [
          { label, href },
          status,
        ]),
      },
      {
        title: alert.timeline.title,
        columns: [t("event"), t("date")],
        rows: alert.timeline.rows
          .slice(-3)
          .map(({ label, value }) => [label, value]),
      },
    ],
    action: { title: t("nextTitle"), text: alert.next },
    buttons: alert.actions,
    details: alert.details.rows,
  };
  const { jsx } = renderInternalMail(content);
  // Keep the full account identifiers in the HTML link destinations only.
  return { jsx, text: alert.body };
}
