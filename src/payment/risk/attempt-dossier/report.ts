import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";

import { formatIpNetwork } from "@/leads/geo/asn/network-type";
import { scopedTranslation as geoTranslation } from "@/leads/geo/i18n";
import type { InternalMailContent } from "@/messenger/internal-mail";

import type {
  AccountAttempt,
  AccountLink,
  AttemptCard,
  AttemptReport,
} from "./evidence";
import { type DossierT, scopedTranslation } from "./i18n";

export const ATTEMPT_REPORT_WINDOW_HOURS = 24;
/** The newest show the pattern. The dossier has them all. */
const MAIL_ROWS = 5;

export const attemptColumns = [
  "when",
  "amount",
  "result",
  "name",
  "card",
  "address",
  "threeDs",
  "buyer",
] as const;
type AttemptColumn = (typeof attemptColumns)[number];

export function attemptColumnLabel(column: AttemptColumn, t: DossierT): string {
  switch (column) {
    case "amount":
      return t("amount");
    case "threeDs":
      return t("threeDs");
    default:
      return t(`report.${column}`);
  }
}

/** Brand, first digits and last four. Nobody here ever sees a full number. */
export function cardLabel(card: AttemptCard, t: DossierT): string {
  const number = [
    card.bin?.replace(/(\d{4})(?=\d)/gu, "$1 "),
    card.last4 && `•••• ${card.last4}`,
  ]
    .filter(Boolean)
    .join(" ");
  const brand =
    card.brand &&
    `${card.brand.slice(0, 1).toUpperCase()}${card.brand.slice(1)}`;
  return (
    [[brand, number].filter(Boolean).join(" "), card.country]
      .filter(Boolean)
      .join(" · ") || t("missing")
  );
}

/** The same facts, in the same words, for the screen and every admin mail. */
export function attemptCells(
  attempt: AccountAttempt,
  locale: CountryLanguage,
): Record<AttemptColumn, string> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: geoT } = geoTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const missing = t("missing");
  const country = (code: string | null | undefined): string | null =>
    code && /^[A-Z]{2}$/u.test(code)
      ? (new Intl.DisplayNames(intl, { type: "region" }).of(code) ?? code)
      : null;
  const { address, network } = attempt;
  const checks = (
    [
      ["streetAvs", attempt.streetAvs],
      ["zipAvs", attempt.zipAvs],
    ] as const
  ).flatMap(([label, check]) =>
    check ? [`${t(label)}: ${t(`check.${check}`)}`] : [],
  );
  const place = [
    address?.line1,
    [address?.postalCode, address?.city].filter(Boolean).join(" "),
    country(address?.country),
  ].filter(Boolean);
  return {
    when: [
      `${new Intl.DateTimeFormat(intl, {
        dateStyle: "short",
        timeStyle: "medium",
        hourCycle: "h23",
        timeZone: "UTC",
      }).format(new Date(attempt.attemptedAt))} UTC`,
      attempt.paymentId,
    ]
      .filter(Boolean)
      .join("\n"),
    amount:
      attempt.amount !== null && attempt.currency
        ? formatCurrency(attempt.amount, attempt.currency, locale)
        : missing,
    result: [
      attempt.refusedByUs ? t("report.refused") : t(`state.${attempt.status}`),
      attempt.declineCode,
    ]
      .filter(Boolean)
      .join("\n"),
    name: attempt.name
      ? attempt.nameFilledIn
        ? `${attempt.name}\n(${t("report.filledIn")})`
        : attempt.name
      : missing,
    card: attempt.card
      ? cardLabel(attempt.card, t)
      : attempt.method && attempt.method !== "card"
        ? attempt.method
        : missing,
    address: [place.join(", ") || missing, ...checks].join("\n"),
    threeDs:
      attempt.threeDs === null
        ? missing
        : t(attempt.threeDs ? "three.authenticated" : "three.not_verified"),
    buyer: [
      country(attempt.buyerCountry) ?? missing,
      network &&
        network.kind !== "unknown" &&
        formatIpNetwork(network, geoT(`network.${network.kind}`)),
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function linkLabel(link: AccountLink, t: DossierT): string {
  return link.card
    ? `${t(`report.by.${link.by}`)}: ${cardLabel(link.card, t)}`
    : t(`report.by.${link.by}`);
}

/** What stands out, in one sentence. A single card or name is no finding. */
export function reportReason(
  { summary }: Pick<AttemptReport, "summary">,
  t: DossierT,
): string {
  const facts = [
    summary.cards > 1 && t("report.cards", { count: summary.cards }),
    summary.names > 1 && t("report.names", { count: summary.names }),
    summary.addresses > 1 &&
      t("report.addresses", { count: summary.addresses }),
    summary.countries > 1 &&
      t("report.countries", { count: summary.countries }),
    summary.buyerCountries > 1 &&
      t("report.buyerCountries", { count: summary.buyerCountries }),
    summary.foreignAttempts > 0 &&
      t("report.foreign", { count: summary.foreignAttempts }),
    summary.fraudDeclines > 0 &&
      t("report.fraud", { count: summary.fraudDeclines }),
    summary.sharedCardAccounts > 0 &&
      t("report.shared", { count: summary.sharedCardAccounts }),
  ].filter((fact) => fact !== false);
  return facts.length
    ? t("report.sentence", {
        hours: ATTEMPT_REPORT_WINDOW_HOURS,
        facts: facts.join(", "),
      })
    : t("report.nothing", { hours: ATTEMPT_REPORT_WINDOW_HOURS });
}

/** The report for an admin mail: two columns, so that it fits a phone. */
export function attemptReportMail(
  report: AttemptReport,
  locale: CountryLanguage,
): Required<Pick<InternalMailContent, "figures" | "tables">> {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    figures: [{ label: "", value: reportReason(report, t) }],
    tables: [
      {
        title: t("providerAttempts"),
        columns: [attemptColumnLabel("when", t), attemptColumnLabel("name", t)],
        rows: report.attempts.slice(0, MAIL_ROWS).map((attempt) => {
          const cells = attemptCells(attempt, locale);
          const labelled = (column: AttemptColumn): string =>
            `${attemptColumnLabel(column, t)}: ${cells[column]}`;
          return [
            [cells.when, cells.amount, cells.result, labelled("threeDs")],
            [
              cells.name,
              labelled("card"),
              labelled("address"),
              labelled("buyer"),
            ],
          ].map((lines) => lines.join("\n"));
        }),
      },
      {
        title: t("report.linked"),
        columns: [t("userId")],
        rows: report.links.map((link) => [
          `${link.userId}\n${linkLabel(link, t)}`,
        ]),
      },
    ],
  };
}
